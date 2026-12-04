<?php

namespace App\Http\Controllers;

use App\Models\CustomCakeRequest;
use App\Models\Media;
use App\Services\PricingService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CustomRequestController extends Controller
{
    public function __construct(private PricingService $pricing)
    {
    }

    public function price(Request $request)
    {
        $request->validate(['config' => 'required|array']);

        return response()->json($this->pricing->customCake($request->input('config')));
    }

    /** Submit a custom design for a quote (without paying yet). */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:255',
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+()\-\s]{7,20}$/'],
            'config' => 'required|array',
            'config.message' => 'nullable|string|max:' . config('cake_builder.message_max'),
            'config.instructions' => 'nullable|string|max:1000',
            'config.occasion' => 'nullable|string|max:40',
            'event_date' => 'required|date|after_or_equal:' . now()->addDays(config('cake_builder.min_lead_days'))->toDateString(),
            'reference_media_id' => 'nullable|uuid',
        ]);

        $price = $this->pricing->customCake($data['config']);
        $mediaId = $data['reference_media_id'] ?? null;
        if ($mediaId && ! Media::whereKey($mediaId)->exists()) {
            $mediaId = null;
        }

        $custom = CustomCakeRequest::create([
            'reference_code' => 'CR-' . Str::upper(Str::random(6)),
            'user_id' => $request->user('sanctum')?->id,
            'name' => $data['name'],
            'email' => Str::lower($data['email']),
            'phone' => $data['phone'] ?? null,
            'config' => $data['config'] + ['breakdown' => $price['breakdown']],
            'estimated_price' => $price['total'],
            'reference_media_id' => $mediaId,
            'event_date' => $data['event_date'],
            'status' => 'new',
        ]);

        return response()->json(['request' => $custom], 201);
    }

    public function mine(Request $request)
    {
        return response()->json(
            CustomCakeRequest::where('user_id', $request->user()->id)->latest()->get()
        );
    }
}
