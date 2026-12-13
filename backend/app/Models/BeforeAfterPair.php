<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BeforeAfterPair extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'before_media_id',
        'after_media_id',
        'label_before',
        'label_after',
        'position',
    ];

    protected function casts(): array
    {
        return [
            'position' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function beforeMedia(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'before_media_id');
    }

    public function afterMedia(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'after_media_id');
    }
}
