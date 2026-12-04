<?php

namespace App\Http\Controllers;

use App\Models\Media;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    /**
     * Upload an image (reference photo for a custom cake or moodboard).
     * Validated by real MIME sniffing, size-limited and re-checked as an image.
     */
    public function store(Request $request)
    {
        $max = (int) config('shop.max_upload_kb');
        $request->validate([
            'file' => "required|file|image|mimetypes:image/jpeg,image/png,image/webp|max:{$max}|dimensions:min_width=100,min_height=100,max_width=8000,max_height=8000",
            'purpose' => 'nullable|in:reference,moodboard,product',
        ]);

        $purpose = $request->input('purpose', 'reference');
        $user = $request->user('sanctum');
        if ($purpose === 'product' && ! $user?->isAdmin()) {
            abort(403);
        }

        $media = $this->persist($request->file('file'), $purpose, $user?->id);

        return response()->json(['id' => $media->id, 'url' => $media->url()], 201);
    }

    public static function persist($file, string $purpose, ?int $userId): Media
    {
        return Media::create([
            'user_id' => $userId,
            'purpose' => $purpose,
            'original_name' => mb_substr(preg_replace('/[^\w.\- ]/u', '', $file->getClientOriginalName()), 0, 120),
            'mime' => $file->getMimeType(),
            'size' => $file->getSize(),
            'data' => base64_encode(file_get_contents($file->getRealPath())),
        ]);
    }

    public function show(string $id)
    {
        $media = Media::find($id);
        abort_unless($media, 404);

        return response(base64_decode($media->data), 200, [
            'Content-Type' => $media->mime,
            'Cache-Control' => 'public, max-age=31536000, immutable',
            'X-Content-Type-Options' => 'nosniff',
            'Content-Disposition' => 'inline',
        ]);
    }
}
