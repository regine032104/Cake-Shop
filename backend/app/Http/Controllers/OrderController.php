<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders)
    {
    }

    private function rules(bool $forPlacement): array
    {
        $rules = [
            'items' => 'required|array|min:1|max:30',
            'items.*.type' => 'required|in:product,custom',
            'items.*.product_id' => 'required_if:items.*.type,product|nullable|integer',
            'items.*.size' => 'nullable|string|max:40',
            'items.*.flavor' => 'nullable|string|max:80',
            'items.*.message' => 'nullable|string|max:40',
            'items.*.quantity' => 'required|integer|min:1|max:20',
            'items.*.config' => 'required_if:items.*.type,custom|nullable|array',
            'items.*.reference_media_id' => 'nullable|uuid',
            'fulfillment' => 'required|in:delivery,pickup',
            'voucher_code' => 'nullable|string|max:40',
            'gift' => 'nullable|array',
            'gift.enabled' => 'nullable|boolean',
            'gift.wrap' => 'nullable|boolean',
            'gift.premium_card' => 'nullable|boolean',
        ];

        if ($forPlacement) {
            $rules += [
                'customer.name' => 'required|string|max:120',
                'customer.email' => 'required|email|max:255',
                'customer.phone' => ['required', 'string', 'max:20', 'regex:/^[0-9+()\-\s]{7,20}$/'],
                'address' => 'required_if:fulfillment,delivery|nullable|string|max:500',
                'city' => 'required_if:fulfillment,delivery|nullable|string|max:100',
                'scheduled_date' => 'required|date|after:today',
                'time_slot' => ['required', 'string', Rule::in(config('shop.time_slots'))],
                'payment_method' => ['required', Rule::in(Order::PAYMENT_METHODS)],
                'payment_reference' => 'nullable|string|max:60',
                'notes' => 'nullable|string|max:1000',
                'gift.recipient_name' => 'required_if:gift.enabled,true|nullable|string|max:120',
                'gift.recipient_phone' => 'nullable|string|max:20',
                'gift.sender_name' => 'nullable|string|max:120',
                'gift.card_message' => 'nullable|string|max:300',
                'gift.hide_price' => 'nullable|boolean',
            ];
        }

        return $rules;
    }

    /** Server-side price preview for the cart / checkout summary. */
    public function quote(Request $request)
    {
        $data = $request->validate($this->rules(false));
        $quote = $this->orders->quote($data);

        return response()->json([
            'subtotal' => $quote['subtotal'],
            'discount' => $quote['discount'],
            'delivery_fee' => $quote['delivery_fee'],
            'gift_fee' => $quote['gift_fee'],
            'total' => $quote['total'],
            'voucher' => $quote['voucher']?->only(['code', 'type', 'value', 'description']),
            'earliest_date' => $quote['earliest_date'],
            'lines' => collect($quote['lines'])->map(fn ($l) => [
                'name' => $l['name'],
                'unit_price' => $l['unit_price'],
                'quantity' => $l['quantity'],
                'line_total' => $l['line_total'],
            ]),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules(true));
        $order = $this->orders->place($data, $request->user('sanctum'));

        return response()->json(['order' => $order], 201);
    }

    /** Public tracking: requires the order number AND the email used at checkout. */
    public function track(Request $request)
    {
        $data = $request->validate([
            'order_number' => 'required|string|max:40',
            'email' => 'required|email',
        ]);

        $order = Order::with(['items', 'history'])
            ->where('order_number', Str::upper(trim($data['order_number'])))
            ->where('customer_email', Str::lower($data['email']))
            ->first();

        if (! $order) {
            return response()->json(['message' => 'We couldn\'t find an order with those details.'], 404);
        }

        return response()->json(['order' => $order->makeHidden(['admin_notes'])]);
    }

    public function mine(Request $request)
    {
        return response()->json(
            $request->user()->orders()->with('items')->latest()->paginate(10)
        );
    }

    public function show(Request $request, string $number)
    {
        $order = $request->user()->orders()->with(['items', 'history'])->where('order_number', $number)->firstOrFail();

        return response()->json(['order' => $order->makeHidden(['admin_notes'])]);
    }

    /** Customers may cancel only while the studio has not started on the order. */
    public function cancel(Request $request, string $number)
    {
        $order = $request->user()->orders()->where('order_number', $number)->firstOrFail();
        abort_unless(in_array($order->status, ['pending', 'confirmed'], true), 422, 'This order can no longer be cancelled online. Please contact us.');

        $order->update(['status' => 'cancelled']);
        $order->recordStatus('cancelled', 'Cancelled by customer');

        return response()->json(['order' => $order->fresh(['items', 'history'])]);
    }
}
