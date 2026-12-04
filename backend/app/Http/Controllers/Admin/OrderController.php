<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::withCount('items');

        if ($q = trim((string) $request->input('q'))) {
            $like = '%' . mb_strtolower($q) . '%';
            $query->where(fn ($w) => $w->whereRaw('LOWER(order_number) LIKE ?', [$like])
                ->orWhereRaw('LOWER(customer_name) LIKE ?', [$like])
                ->orWhereRaw('LOWER(customer_email) LIKE ?', [$like])
                ->orWhere('customer_phone', 'like', '%' . $q . '%'));
        }
        foreach (['status', 'payment_status', 'payment_method', 'fulfillment'] as $field) {
            if ($v = $request->input($field)) {
                $query->where($field, $v);
            }
        }
        if ($from = $request->input('from')) {
            $query->whereDate('scheduled_date', '>=', $from);
        }
        if ($to = $request->input('to')) {
            $query->whereDate('scheduled_date', '<=', $to);
        }
        if ($request->boolean('custom_only')) {
            $query->whereHas('items', fn ($i) => $i->where('type', 'custom'));
        }

        $request->input('sort') === 'schedule'
            ? $query->orderBy('scheduled_date')
            : $query->latest();

        return response()->json($query->paginate($request->integer('per_page', 15)));
    }

    public function show(Order $order)
    {
        return response()->json([
            'order' => $order->load(['items.customRequest', 'history', 'user:id,first_name,last_name,email']),
        ]);
    }

    public function update(Request $request, Order $order)
    {
        $data = $request->validate([
            'status' => ['nullable', Rule::in(Order::STATUSES)],
            'payment_status' => ['nullable', Rule::in(Order::PAYMENT_STATUSES)],
            'scheduled_date' => 'nullable|date',
            'time_slot' => ['nullable', Rule::in(config('shop.time_slots'))],
            'admin_notes' => 'nullable|string|max:2000',
            'status_note' => 'nullable|string|max:200',
        ]);

        $previousStatus = $order->status;
        foreach (['status', 'payment_status', 'scheduled_date', 'time_slot'] as $field) {
            if (! empty($data[$field])) {
                $order->{$field} = $data[$field];
            }
        }
        if ($request->has('admin_notes')) {
            $order->admin_notes = $data['admin_notes'] ?? null;
        }
        $paymentChanged = $order->isDirty('payment_status');
        $order->save();

        if (! empty($data['status']) && $data['status'] !== $previousStatus) {
            $order->recordStatus($data['status'], $data['status_note'] ?? null);
        }
        if ($paymentChanged) {
            $order->recordStatus($order->status, 'Payment marked as ' . str_replace('_', ' ', $order->payment_status));
        }

        return response()->json(['order' => $order->fresh(['items.customRequest', 'history'])]);
    }

    public function destroy(Order $order)
    {
        abort_unless($order->status === 'cancelled', 422, 'Only cancelled orders can be deleted. Cancel it first.');
        $order->delete();

        return response()->json(['message' => 'Order deleted.']);
    }
}
