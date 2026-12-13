<?php

namespace App\Models;

use App\Enums\SectionType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Section extends Model
{
    use HasFactory;

    protected $fillable = [
        'portfolio_id',
        'type',
        'position',
        'is_visible',
        'content',
    ];

    protected function casts(): array
    {
        return [
            'type' => SectionType::class,
            'position' => 'integer',
            'is_visible' => 'boolean',
            'content' => 'array',
        ];
    }

    public function portfolio(): BelongsTo
    {
        return $this->belongsTo(Portfolio::class);
    }
}
