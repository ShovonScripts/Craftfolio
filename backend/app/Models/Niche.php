<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Niche extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'label',
        'default_sections',
        'project_types',
        'icon',
    ];

    protected function casts(): array
    {
        return [
            'default_sections' => 'array',
            'project_types' => 'array',
        ];
    }

    public function portfolios(): HasMany
    {
        return $this->hasMany(Portfolio::class);
    }
}
