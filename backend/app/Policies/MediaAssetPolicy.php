<?php

namespace App\Policies;

use App\Models\MediaAsset;
use App\Models\User;

class MediaAssetPolicy
{
    public function view(User $user, MediaAsset $mediaAsset): bool
    {
        return $user->portfolio?->id === $mediaAsset->portfolio_id;
    }

    public function delete(User $user, MediaAsset $mediaAsset): bool
    {
        return $user->portfolio?->id === $mediaAsset->portfolio_id;
    }
}
