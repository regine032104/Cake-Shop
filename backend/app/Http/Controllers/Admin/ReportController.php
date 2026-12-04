<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Support\Sql;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class ReportController extends Controller
{
    public function __invoke(Request $request)
    {
        $data = $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
            'group' => 'nullable|in:day,month',
        ]);

        $from = Carbon::parse($data['from'] ?? now()->subDays(29))->startOfDay();
        $to = Carbon::parse($data['to'] ?? now())->endOfDay();
        $group = $data['group'] ?? 'day';
        $period = $group === 'month' ? Sql::month('created_at') : Sql::day('created_at');

        $base = fn () => Order::whereBetween('created_at', [$from, $to])->where('status', '!=', 'cancelled');

        $series = $base()
            ->selectRaw("{$period} as period, SUM(total) as revenue, COUNT(*) as orders, SUM(discount) as discounts")
            ->groupBy('period')->orderBy('period')->get();

        $byMethod = $base()->selectRaw('payment_method, COUNT(*) as orders, SUM(total) as revenue')
            ->groupBy('payment_method')->get();

        $byFulfillment = $base()->selectRaw('fulfillment, COUNT(*) as orders')->groupBy('fulfillment')->get();

        $items = fn () => OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereBetween('orders.created_at', [$from, $to])
            ->where('orders.status', '!=', 'cancelled');

        $byCategory = $items()
            ->leftJoin('products', 'products.id', '=', 'order_items.product_id')
            ->leftJoin('categories', 'categories.id', '=', 'products.category_id')
            ->selectRaw("COALESCE(categories.name, CASE WHEN order_items.type = 'custom' THEN 'Custom cakes' ELSE 'Uncategorised' END) as category, SUM(order_items.line_total) as revenue, SUM(order_items.quantity) as qty")
            ->groupByRaw("COALESCE(categories.name, CASE WHEN order_items.type = 'custom' THEN 'Custom cakes' ELSE 'Uncategorised' END)")
            ->orderByDesc('revenue')->get();

        $topProducts = $items()
            ->selectRaw('order_items.name, SUM(order_items.quantity) as qty, SUM(order_items.line_total) as revenue')
            ->groupBy('order_items.name')->orderByDesc('revenue')->limit(10)->get();

        $orders = $base()->count();
        $revenue = (float) $base()->sum('total');

        return response()->json([
            'range' => ['from' => $from->toDateString(), 'to' => $to->toDateString(), 'group' => $group],
            'summary' => [
                'revenue' => $revenue,
                'orders' => $orders,
                'average_order' => $orders ? round($revenue / $orders, 2) : 0,
                'discounts' => (float) $base()->sum('discount'),
                'cancelled' => Order::whereBetween('created_at', [$from, $to])->where('status', 'cancelled')->count(),
            ],
            'series' => $series,
            'by_payment_method' => $byMethod,
            'by_fulfillment' => $byFulfillment,
            'by_category' => $byCategory,
            'top_products' => $topProducts,
        ]);
    }
}
