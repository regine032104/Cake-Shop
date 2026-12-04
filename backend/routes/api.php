<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\Admin;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\CustomRequestController;
use App\Http\Controllers\EngagementController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\OrderController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Whisk & Reverie API
|--------------------------------------------------------------------------
| Public catalogue → guest-friendly ordering → signed-in customer features →
| admin ("studio") dashboard. All write endpoints validate input server-side.
*/

Route::get('/health', fn () => response()->json(['status' => 'ok', 'time' => now()->toIso8601String()]));

// ---- Public catalogue ------------------------------------------------------
Route::get('/settings', [CatalogController::class, 'settings']);
Route::get('/builder-options', [CatalogController::class, 'builderOptions']);
Route::get('/categories', [CatalogController::class, 'categories']);
Route::get('/products', [CatalogController::class, 'products']);
Route::get('/products/{slug}', [CatalogController::class, 'product']);
Route::get('/reviews/featured', [CatalogController::class, 'featuredReviews']);
Route::get('/credits', [CatalogController::class, 'credits']);
Route::post('/recommendations', [CatalogController::class, 'recommend'])->middleware('throttle:30,1');
Route::get('/media/{id}', [MediaController::class, 'show'])->whereUuid('id');

// ---- Auth ------------------------------------------------------------------
Route::middleware('throttle:auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

// ---- Ordering (guests welcome) --------------------------------------------
Route::post('/cart/quote', [OrderController::class, 'quote'])->middleware('throttle:60,1');
Route::post('/orders', [OrderController::class, 'store'])->middleware('throttle:10,1');
Route::post('/orders/track', [OrderController::class, 'track'])->middleware('throttle:20,1');
Route::post('/custom-cakes/price', [CustomRequestController::class, 'price'])->middleware('throttle:120,1');
Route::post('/custom-cakes', [CustomRequestController::class, 'store'])->middleware('throttle:10,1');
Route::post('/uploads', [MediaController::class, 'store'])->middleware('throttle:uploads');
Route::post('/contact', [EngagementController::class, 'contact'])->middleware('throttle:5,1');

// ---- Signed-in customers --------------------------------------------------
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfile']);
    Route::put('/me/password', [AuthController::class, 'updatePassword']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/me/orders', [OrderController::class, 'mine']);
    Route::get('/me/orders/{number}', [OrderController::class, 'show']);
    Route::post('/me/orders/{number}/cancel', [OrderController::class, 'cancel']);
    Route::get('/me/custom-cakes', [CustomRequestController::class, 'mine']);

    Route::get('/me/wishlist', [AccountController::class, 'wishlist']);
    Route::post('/me/wishlist', [AccountController::class, 'addWishlist']);
    Route::post('/me/wishlist/sync', [AccountController::class, 'syncWishlist']);
    Route::delete('/me/wishlist/{productId}', [AccountController::class, 'removeWishlist'])->whereNumber('productId');

    Route::get('/me/moodboard', [AccountController::class, 'moodboard']);
    Route::post('/me/moodboard', [AccountController::class, 'addMoodboard']);
    Route::delete('/me/moodboard/{item}', [AccountController::class, 'removeMoodboard']);

    Route::get('/me/celebrations', [AccountController::class, 'celebrations']);
    Route::post('/me/celebrations', [AccountController::class, 'saveCelebration']);
    Route::put('/me/celebrations/{celebration}', [AccountController::class, 'saveCelebration']);
    Route::delete('/me/celebrations/{celebration}', [AccountController::class, 'deleteCelebration']);
    Route::get('/me/celebrations/{celebration}/ideas', [AccountController::class, 'celebrationIdeas']);

    Route::post('/reviews', [EngagementController::class, 'review'])->middleware('throttle:5,1');
});

// ---- Studio dashboard (admins only) ---------------------------------------
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard', Admin\DashboardController::class);
    Route::get('/reports', Admin\ReportController::class);

    Route::get('/products', [Admin\ProductController::class, 'index']);
    Route::post('/products', [Admin\ProductController::class, 'store']);
    Route::post('/products/upload', [Admin\ProductController::class, 'uploadImage'])->middleware('throttle:uploads');
    Route::get('/products/{product}', [Admin\ProductController::class, 'show']);
    Route::put('/products/{product}', [Admin\ProductController::class, 'update']);
    Route::delete('/products/{product}', [Admin\ProductController::class, 'destroy']);

    Route::get('/orders', [Admin\OrderController::class, 'index']);
    Route::get('/orders/{order}', [Admin\OrderController::class, 'show']);
    Route::put('/orders/{order}', [Admin\OrderController::class, 'update']);
    Route::delete('/orders/{order}', [Admin\OrderController::class, 'destroy']);

    $m = Admin\ManagementController::class;
    Route::get('/categories', [$m, 'categories']);
    Route::post('/categories', [$m, 'saveCategory']);
    Route::put('/categories/{category}', [$m, 'saveCategory']);
    Route::delete('/categories/{category}', [$m, 'deleteCategory']);

    Route::get('/customers', [$m, 'customers']);
    Route::get('/customers/{user}', [$m, 'customer']);
    Route::put('/customers/{user}', [$m, 'updateCustomer']);

    Route::get('/custom-requests', [$m, 'customRequests']);
    Route::put('/custom-requests/{customRequest}', [$m, 'updateCustomRequest']);

    Route::get('/inventory', [$m, 'inventory']);
    Route::post('/inventory', [$m, 'saveInventory']);
    Route::put('/inventory/{item}', [$m, 'saveInventory']);
    Route::delete('/inventory/{item}', [$m, 'deleteInventory']);

    Route::get('/vouchers', [$m, 'vouchers']);
    Route::post('/vouchers', [$m, 'saveVoucher']);
    Route::put('/vouchers/{voucher}', [$m, 'saveVoucher']);
    Route::delete('/vouchers/{voucher}', [$m, 'deleteVoucher']);

    Route::get('/reviews', [$m, 'reviews']);
    Route::put('/reviews/{review}', [$m, 'updateReview']);
    Route::delete('/reviews/{review}', [$m, 'deleteReview']);

    Route::get('/messages', [$m, 'messages']);
    Route::put('/messages/{message}', [$m, 'updateMessage']);

    Route::get('/settings', [$m, 'settings']);
    Route::put('/settings/{group}', [$m, 'updateSettings']);
});
