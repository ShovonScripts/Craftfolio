<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreContactMessageRequest;
use App\Http\Resources\ContactMessageResource;
use App\Mail\NewContactMessageMail;
use App\Models\ContactMessage;
use App\Models\Portfolio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class ContactMessageController extends Controller
{
    public function submit(StoreContactMessageRequest $request): JsonResponse
    {
        $portfolio = Portfolio::query()
            ->where('is_published', true)
            ->with('user')
            ->firstOrFail();

        $validated = $request->validated();

        $message = ContactMessage::create([
            'portfolio_id' => $portfolio->id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'subject' => $validated['subject'] ?? null,
            'message' => $validated['message'],
            'ip_hash' => hash('sha256', ($request->ip() ?? '').config('app.key')),
            'user_agent' => Str::limit((string) $request->userAgent(), 500, ''),
            'is_read' => false,
        ]);

        $recipient = $portfolio->email_public ?: $portfolio->user?->email;
        if ($recipient) {
            Mail::to($recipient)->queue(new NewContactMessageMail($message));
        }

        return response()->json([
            'data' => [
                'message' => 'Message sent successfully.',
            ],
        ], 201);
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $perPage = min(50, max(1, (int) $request->integer('per_page', 20)));

        return ContactMessageResource::collection(
            $portfolio->contactMessages()->paginate($perPage)
        );
    }

    public function update(Request $request, ContactMessage $contactMessage): ContactMessageResource
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        abort_unless($contactMessage->portfolio_id === $portfolio->id, 403);

        $validated = $request->validate([
            'is_read' => ['sometimes', 'boolean'],
        ]);

        $contactMessage->update([
            'is_read' => $validated['is_read'] ?? true,
        ]);

        return new ContactMessageResource($contactMessage->fresh());
    }

    public function destroy(Request $request, ContactMessage $contactMessage): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        abort_unless($contactMessage->portfolio_id === $portfolio->id, 403);

        $contactMessage->delete();

        return response()->json(null, 204);
    }
}
