<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookCollection extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'book_volume_id',
        'status',
        'book_data',
    ];

    protected $casts = [
        'book_data' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
