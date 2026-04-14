<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('book_collections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('book_volume_id'); // Google Books Volume ID
            $table->enum('status', ['reading', 'completed'])->default('reading');
            $table->json('book_data')->nullable(); // Cache book info from Google Books API
            $table->timestamps();
            
            $table->unique(['user_id', 'book_volume_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_collections');
    }
};
