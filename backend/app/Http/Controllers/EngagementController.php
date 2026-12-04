<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\Request;

class EngagementController extends Controller
{
    public function contact(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:255',
            'subject' => 'nullable|string|max:150',
            'message' => 'required|string|min:10|max:3000',
        ]);
        ContactMessage::create($data);

        return response()->json(['message' => 'Thank you! We\'ll reply within one business day.'], 201);
    }

    /** Reviews are held for moderation before appearing publicly. */
    public function review(Request $request)
    {
        $data = $request->validate([
            'product_id' => 'required|integer|exists:products,id',
            'rating' => 'required|integer|min:1|max:5',
            'title' => 'nullable|string|max:120',
            'body' => 'required|string|min:10|max:2000',
            'occasion' => 'nullable|string|max:40',
        ]);
        $user = $request->user();
        Review::create($data + ['user_id' => $user->id, 'name' => $user->first_name . ' ' . mb_substr($user->last_name, 0, 1) . '.', 'status' => 'pending']);

        return response()->json(['message' => 'Thanks for sharing! Your review will appear once our team has read it.'], 201);
    }
}
