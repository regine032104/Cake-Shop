<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CustomCakeRequest;
use App\Models\InventoryItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Review;
use App\Models\User;
use App\Support\Sql;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /** Statuses that count as real revenue (cancelled and unconfirmed orders are excluded). */
    public const REVENUE_STATUSES = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed'];

    public function __invoke()
    {
        $since = Carbon::today()->subDays(29);

        $byStatus = Order::select('status', DB::raw('COUNT(*) as total'))->groupBy('status')->pluck('total', 'status');

        $daily = Order::whereIn('status', self::REVENUE_STATUSES)
            ->where('created_at', '>=', $since)
            ->selectRaw(Sql::day('created_at') . ' as day, SUM(total) as revenue, COUNT(*) as orders')
            ->groupBy('day')->orderBy('day')->get()->keyBy('day');

        $series = collect(range(0, 29))->map(function ($i) use ($since, $daily) {
            $day = $since->copy()->addDays($i)->toDateString();

            return [
                'date' => $day,
                'revenue' => (float) ($daily[$day]->revenue ?? 0),
                'orders' => (int) ($daily[$day]->orders ?? 0),
            ];
        });

        $best = OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->where('orders.status', '!=', 'cancelled')
            ->selectRaw('order_items.name, SUM(order_items.quantity) as qty, SUM(order_items.line_total) as revenue')
            ->groupBy('order_items.name')->orderByDesc('qty')->limit(5)->get();

        $inProgress = collect(['confirmed', 'preparing', 'ready', 'out_for_delivery'])
            ->sum(fn ($s) => (int) ($byStatus[$s] ?? 0));

        return response()->json([
            'totals' => [
                'sales' => (float) Order::whereIn('status', self::REVENUE_STATUSES)->sum('total'),
                'sales_30d' => (float) $series->sum('revenue'),
                'orders' => Order::count(),
                'pending' => (int) ($byStatus['pending'] ?? 0),
                'in_progress' => $inProgress,
                'completed' => (int) ($byStatus['completed'] ?? 0),
                'cancelled' => (int) ($byStatus['cancelled'] ?? 0),
                'customers' => User::where('role', 'customer')->count(),
                'custom_requests_open' => CustomCakeRequest::whereIn('status', ['new', 'reviewing'])->count(),
                'reviews_pending' => Review::where('status', 'pending')->count(),
                'payments_to_verify' => Order::where('payment_status', 'pending_verification')->count(),
                'low_stock' => InventoryItem::whereColumn('quantity', '<=', 'reorder_level')->count(),
            ],
            'status_breakdown' => $byStatus,
            'sales_series' => $series,
            'best_sellers' => $best,
            'recent_orders' => Order::latest()->limit(8)->get([
                'id', 'order_number', 'customer_name', 'total', 'status', 'payment_status', 'payment_method', 'created_at',
            ]),
            'upcoming' => Order::whereNotIn('status', ['completed', 'cancelled'])
                ->whereBetween('scheduled_date', [Carbon::today()->toDateString(), Carbon::today()->addDays(7)->toDateString()])
                ->orderBy('scheduled_date')->orderBy('time_slot')->limit(10)
                ->get(['id', 'order_number', 'customer_name', 'scheduled_date', 'time_slot', 'fulfillment', 'status']),
        ]);
    }
}
