<?php

namespace App\Policies;

use App\Models\BookCollection;
use App\Models\User;

class BookCollectionPolicy
{
    public function update(User $user, BookCollection $bookCollection): bool
    {
        return $user->id === $bookCollection->user_id;
    }

    public function delete(User $user, BookCollection $bookCollection): bool
    {
        return $user->id === $bookCollection->user_id;
    }
}
