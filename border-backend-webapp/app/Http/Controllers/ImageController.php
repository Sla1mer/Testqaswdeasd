<?php

namespace App\Http\Controllers;

use App\Http\Services\EventService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ImageController extends Controller
{
    public function upload(Request $request)
    {

        $validated = $request->validate([
            'image' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ]);

        info("test");

        $file = $validated['image'];
        $ext = $file->getClientOriginalExtension();
        $pathDir = 'uploads/images/' . date('Y/m/d');
        $filename = Str::uuid()->toString() . '.' . strtolower($ext);

        info("test2");

        $storedPath = $file->storeAs($pathDir, $filename, 'public');

        info("test3");

        $url = asset('storage/' . $storedPath); // например: https://site.com/storage/uploads/images/2025/09/05/uuid.jpg [2]

        return response()->json([
            'message' => 'Uploaded',
            'path'    => $storedPath,
            'url'     => $url,
        ], 201);
    }
}
