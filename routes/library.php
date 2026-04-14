<?php

use App\Http\Controllers\BookCollectionController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    // Library Pages (protected)
    Route::inertia('library', 'library/index')->name('library.index');

    // Collection API (requires auth)
    Route::prefix('api/library')->group(function () {
        Route::get('collections', [BookCollectionController::class, 'index'])->name('api.collections.index');
        Route::post('collections', [BookCollectionController::class, 'store'])->name('api.collections.store');
        Route::patch('collections/{bookCollection}', [BookCollectionController::class, 'update'])->name('api.collections.update');
        Route::delete('collections/{bookCollection}', [BookCollectionController::class, 'destroy'])->name('api.collections.destroy');
    });
});

// Public routes — no auth needed
Route::inertia('library/search', 'library/search')->name('library.search');
Route::inertia('library/book/{volumeId}', 'library/book-detail')->name('library.book.show');

// Google Books proxy — public, no auth needed
Route::prefix('api/library')->group(function () {
    Route::get('search', [BookCollectionController::class, 'searchBooks'])->name('api.books.search');
    Route::get('category', [BookCollectionController::class, 'getBooksByCategory'])->name('api.books.category');
    Route::get('books/{volumeId}', [BookCollectionController::class, 'getBookDetails'])->name('api.books.show');
});
