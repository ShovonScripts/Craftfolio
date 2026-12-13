<?php

namespace App\Models;

use App\Enums\MediaKind;
use App\Enums\MediaStatus;
use App\Models\Concerns\HasUlid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MediaAsset extends Model
{
    use HasFactory, HasUlid;

    protected $fillable = [
        'ulid',
        'portfolio_id',
        'kind',
        'disk',
        'path',
        'original_name',
        'mime',
        'size_bytes',
        'width',
        'height',
        'duration_sec',
        'blurhash',
        'alt_text',
        'variants',
        'status',
        'meta',
    ];

    protected function casts(): array
    {
        return [
            'kind' => MediaKind::class,
            'status' => MediaStatus::class,
            'size_bytes' => 'integer',
            'width' => 'integer',
            'height' => 'integer',
            'duration_sec' => 'integer',
            'variants' => 'array',
            'meta' => 'array',
        ];
    }

    public function portfolio(): BelongsTo
    {
        return $this->belongsTo(Portfolio::class);
    }
}
