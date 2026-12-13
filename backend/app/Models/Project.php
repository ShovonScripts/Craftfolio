<?php

namespace App\Models;

use App\Enums\ProjectType;
use App\Enums\VideoProvider;
use App\Models\Concerns\HasUlid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Project extends Model
{
    use HasFactory, HasUlid, SoftDeletes;

    protected $fillable = [
        'ulid',
        'portfolio_id',
        'category_id',
        'type',
        'title',
        'slug',
        'summary',
        'description',
        'client_name',
        'role',
        'year',
        'tools',
        'video_provider',
        'video_url',
        'cover_media_id',
        'preview_media_id',
        'is_featured',
        'is_published',
        'position',
        'views_count',
    ];

    protected function casts(): array
    {
        return [
            'type' => ProjectType::class,
            'video_provider' => VideoProvider::class,
            'year' => 'integer',
            'tools' => 'array',
            'is_featured' => 'boolean',
            'is_published' => 'boolean',
            'position' => 'integer',
            'views_count' => 'integer',
        ];
    }

    public function portfolio(): BelongsTo
    {
        return $this->belongsTo(Portfolio::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function coverMedia(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'cover_media_id');
    }

    public function previewMedia(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'preview_media_id');
    }

    public function mediaItems(): HasMany
    {
        return $this->hasMany(ProjectMedia::class)->orderBy('position');
    }

    public function beforeAfterPairs(): HasMany
    {
        return $this->hasMany(BeforeAfterPair::class)->orderBy('position');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'project_tag');
    }
}
