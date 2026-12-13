<?php

namespace App\Services;

use App\Enums\AnalyticsEventType;
use App\Models\AnalyticsEvent;
use App\Models\Portfolio;
use App\Models\Project;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AnalyticsService
{
    public function recordEvent(
        Portfolio $portfolio,
        AnalyticsEventType $type,
        Request $request,
        ?string $projectSlug = null,
    ): AnalyticsEvent {
        $project = null;
        if ($projectSlug !== null && $projectSlug !== '') {
            $project = Project::where('portfolio_id', $portfolio->id)
                ->where('is_published', true)
                ->where('slug', $projectSlug)
                ->first();
        }

        if ($project && $type === AnalyticsEventType::ProjectView) {
            $project->increment('views_count');
        }

        $ua = (string) $request->userAgent();
        $device = $this->detectDevice($ua);

        return AnalyticsEvent::create([
            'portfolio_id' => $portfolio->id,
            'project_id' => $project?->id,
            'type' => $type,
            'visitor_hash' => hash('sha256', ($request->ip() ?? '').'|'.now()->toDateString().'|'.config('app.key')),
            'referrer' => Str::limit((string) $request->headers->get('referer', ''), 500, '') ?: null,
            'device' => $device,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function summary(Portfolio $portfolio, string $range): array
    {
        $since = $this->sinceDate($range);

        $counts = AnalyticsEvent::query()
            ->where('portfolio_id', $portfolio->id)
            ->where('created_at', '>=', $since)
            ->select('type', DB::raw('COUNT(*) as total'))
            ->groupBy('type')
            ->pluck('total', 'type');

        $uniqueVisitors = AnalyticsEvent::query()
            ->where('portfolio_id', $portfolio->id)
            ->where('created_at', '>=', $since)
            ->distinct('visitor_hash')
            ->count('visitor_hash');

        return [
            'range' => $this->normalizeRange($range),
            'totals' => [
                'page_views' => (int) ($counts[AnalyticsEventType::PageView->value] ?? 0),
                'project_views' => (int) ($counts[AnalyticsEventType::ProjectView->value] ?? 0),
                'contact_submits' => (int) ($counts[AnalyticsEventType::ContactSubmit->value] ?? 0),
                'showreel_plays' => (int) ($counts[AnalyticsEventType::ShowreelPlay->value] ?? 0),
                'link_clicks' => (int) ($counts[AnalyticsEventType::LinkClick->value] ?? 0),
                'unique_visitors' => $uniqueVisitors,
            ],
            'unread_messages' => $portfolio->contactMessages()->where('is_read', false)->count(),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function topProjects(Portfolio $portfolio, string $range): array
    {
        $since = $this->sinceDate($range);

        $rows = AnalyticsEvent::query()
            ->where('analytics_events.portfolio_id', $portfolio->id)
            ->where('analytics_events.type', AnalyticsEventType::ProjectView->value)
            ->where('analytics_events.created_at', '>=', $since)
            ->whereNotNull('analytics_events.project_id')
            ->join('projects', 'projects.id', '=', 'analytics_events.project_id')
            ->select('projects.ulid', 'projects.title', 'projects.slug', DB::raw('COUNT(*) as views'))
            ->groupBy('projects.id', 'projects.ulid', 'projects.title', 'projects.slug')
            ->orderByDesc('views')
            ->limit(5)
            ->get();

        return $rows->map(fn ($row) => [
            'ulid' => $row->ulid,
            'title' => $row->title,
            'slug' => $row->slug,
            'views' => (int) $row->views,
        ])->all();
    }

    private function normalizeRange(string $range): string
    {
        return in_array($range, ['7d', '30d', '90d'], true) ? $range : '30d';
    }

    private function sinceDate(string $range): CarbonInterface
    {
        $days = match ($this->normalizeRange($range)) {
            '7d' => 7,
            '90d' => 90,
            default => 30,
        };

        return now()->subDays($days);
    }

    private function detectDevice(string $userAgent): string
    {
        $lower = strtolower($userAgent);
        if (str_contains($lower, 'mobile') || str_contains($lower, 'android') || str_contains($lower, 'iphone')) {
            return 'mobile';
        }
        if (str_contains($lower, 'tablet') || str_contains($lower, 'ipad')) {
            return 'tablet';
        }

        return 'desktop';
    }
}
