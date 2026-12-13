<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;

class RevalidateFrontend implements ShouldQueue
{
    use Queueable;

    public int $tries = 2;

    /**
     * @param  array<int, string>  $tags
     */
    public function __construct(public readonly array $tags = ['portfolio']) {}

    public function handle(): void
    {
        $frontendUrl = rtrim((string) env('FRONTEND_URL', ''), '/');
        $secret = (string) env('REVALIDATE_SECRET', '');

        if ($frontendUrl === '' || $secret === '') {
            return;
        }

        Http::timeout(5)
            ->withHeaders([
                'x-revalidate-secret' => $secret,
            ])
            ->post("{$frontendUrl}/api/revalidate", [
                'tags' => $this->tags,
            ]);
    }
}
