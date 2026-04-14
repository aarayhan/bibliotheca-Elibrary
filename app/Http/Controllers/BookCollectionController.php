<?php

namespace App\Http\Controllers;

use App\Models\BookCollection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class BookCollectionController extends Controller
{
    private function booksApiKey(): ?string
    {
        return config('services.google_books.key') ?: null;
    }

    private function fetchBooks(array $params): \Illuminate\Http\JsonResponse
    {
        if ($key = $this->booksApiKey()) {
            $params['key'] = $key;
        }

        $cacheKey = 'books_' . md5(json_encode($params));

        // Only cache successful responses
        if (cache()->has($cacheKey)) {
            return response()->json(cache()->get($cacheKey));
        }

        $response = Http::timeout(10)
            ->get('https://www.googleapis.com/books/v1/volumes', $params);

        if ($response->failed()) {
            // Don't cache errors — return immediately so retry works
            return response()->json([
                'totalItems' => 0,
                'items'      => [],
                'error'      => $response->status(),
            ]);
        }

        $data = $response->json();
        cache()->put($cacheKey, $data, now()->addMinutes(30));

        return response()->json($data);
    }

    public function index(Request $request)
    {
        $collections = BookCollection::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($collections);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'book_volume_id' => 'required|string',
            'status'         => 'required|in:reading,completed',
            'book_data'      => 'nullable|array',
        ]);

        $collection = BookCollection::updateOrCreate(
            ['user_id' => $request->user()->id, 'book_volume_id' => $validated['book_volume_id']],
            ['status' => $validated['status'], 'book_data' => $validated['book_data'] ?? null]
        );

        return response()->json($collection, 201);
    }

    public function update(Request $request, BookCollection $bookCollection)
    {
        $this->authorize('update', $bookCollection);
        $bookCollection->update($request->validate(['status' => 'required|in:reading,completed']));
        return response()->json($bookCollection);
    }

    public function destroy(Request $request, BookCollection $bookCollection)
    {
        $this->authorize('delete', $bookCollection);
        $bookCollection->delete();
        return response()->json(['message' => 'Removed']);
    }

    public function searchBooks(Request $request)
    {
        return $this->fetchBooks([
            'q'          => $request->input('q', ''),
            'maxResults' => (int) $request->input('maxResults', 20),
            'orderBy'    => 'relevance',
        ]);
    }

    public function getBooksByCategory(Request $request)
    {
        $category = $request->input('category', 'fiction');
        return $this->fetchBooks([
            'q'          => "subject:{$category}",
            'maxResults' => (int) $request->input('maxResults', 12),
            'orderBy'    => 'relevance',
        ]);
    }

    public function getBookDetails(Request $request, string $volumeId)
    {
        $params = [];
        if ($key = $this->booksApiKey()) {
            $params['key'] = $key;
        }

        $cacheKey = "book_detail_{$volumeId}";

        $data = Cache::remember($cacheKey, now()->addHours(6), function () use ($volumeId, $params) {
            $response = Http::timeout(10)
                ->get("https://www.googleapis.com/books/v1/volumes/{$volumeId}", $params);
            return $response->json();
        });

        return response()->json($data);
    }
}
