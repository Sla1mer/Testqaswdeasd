<?php

use App\Http\Controllers\TelegramController;
use App\Http\directions\borderCrossings\cameras\Controllers\CameraController;
use App\Http\directions\borderCrossings\Controllers\BorderCrossingController;
use App\Http\directions\borderCrossings\reports\Controllers\ReportController;
use App\Http\directions\borderCrossings\reports\Services\PredictService;
use App\Http\directions\borderCrossings\reports\transports\Controllers\TransportController;
use App\Http\directions\Controllers\DirectionController;
use App\Utils\LogUtils;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::middleware('auth.api')->group(function () {
    Route::prefix('directions')->group(function () {
        Route::get('/', [DirectionController::class, 'index']); // GET /directions
        Route::get('/listWithcountriesNames', [DirectionController::class, 'listWithcountriesNames']); // GET /directions/borderCrossing
    });

    Route::prefix('directions/borderCrossing')->group(function () {
        Route::get('/', [BorderCrossingController::class, 'index']); // GET /directions/borderCrossing
        Route::patch('/updateStatus', [BorderCrossingController::class, 'updateStatus']); // GET /directions/borderCrossing
        Route::post('/send-photo', [TelegramController::class, 'sendPhotoToChat']);
        Route::get('/listWithCityNames', [BorderCrossingController::class, 'listWithCityNames']);
    });

    Route::prefix('directions/borderCrossing')->group(function () {
        Route::get('/cameras', [CameraController::class, 'index']); // GET /directions/borderCrossing/cameras
    });

    Route::prefix('directions/borderCrossing/reports')->group(function () {
        Route::get('/last', [ReportController::class, 'getLastReports']); // GET /directions/borderCrossing/reports/last
        Route::get('/', [ReportController::class, 'index']); // GET /directions/borderCrossing/reports
        Route::post('/', [ReportController::class, 'store']); // POST /directions/borderCrossing/reports
        Route::delete('/', [ReportController::class, 'destroy']); // Delete /directions/borderCrossing/reports
        Route::get('/statistic', [ReportController::class, 'statistics']); // Get /directions/borderCrossing/reports/statistic
        Route::get('/statisticGraph', [ReportController::class, 'statisticsGraph']); // Get /directions/borderCrossing/reports/statisticGraph
        Route::post('/predict', [ReportController::class, 'predict']); // Get /directions/borderCrossing/reports/statisticGraph
    });

    Route::prefix('directions/borderCrossing/queue')->group(function () {
        Route::get('/', [\App\Http\directions\borderCrossings\CarsQueue\Controllers\CarsQueueController::class, 'index']); // GET /directions/borderCrossing/queue
        Route::post('/', [\App\Http\directions\borderCrossings\CarsQueue\Controllers\CarsQueueController::class, 'store']); // POST /directions/borderCrossing/queue
    });

    Route::prefix('directions/borderCrossing/reports')->group(function () {
        Route::get('/transports', [TransportController::class, 'index']); // GET /directions/borderCrossing/reports/transports
    });

    Route::prefix('currency')->group(function () {
        Route::get('/', [\App\Http\directions\currency\Controllers\CurrencyController::class, 'index']); // GET /directions/borderCrossing/reports/transports
    });

    Route::post('/log', function (Request $request) {
        $message = $request->input('message');
        LogUtils::elasticLog($request, $message);
        return response()->json(['status' => 'success']);
    });

    Route::post('/sendMessage', [\App\Http\directions\Controllers\UserActionController::class, 'sendMessage']);

    Route::get('/checkIsBanned', [\App\Http\directions\banUsers\Controllers\BanUserController::class, 'index']);
    Route::delete('/removeBanUser', [\App\Http\directions\banUsers\Controllers\BanUserController::class, 'destroy']);
    Route::get('/getBanUsers', [\App\Http\directions\banUsers\Controllers\BanUserController::class, 'getBanUsers']);


    Route::prefix('directions/userAction')->group(function () {
        Route::post('/saveAction', [\App\Http\directions\Controllers\UserActionController::class, 'store']);
        Route::post('/', [\App\Http\directions\Controllers\UserActionController::class, 'getUsersByAction']);
        Route::get('/getCountUniqueUser', [\App\Http\directions\Controllers\UserActionController::class, 'getCountUniqueUser']);
        Route::get('/getCountActionLastOfWeek', [\App\Http\directions\Controllers\UserActionController::class, 'getCountActionLastOfWeek']);
        Route::get('/getCountryDailySummary', [\App\Http\directions\Controllers\UserActionController::class, 'getCountryDailySummary']);
        Route::get('/getReportsCreatedLastWeek', [\App\Http\directions\Controllers\UserActionController::class, 'getReportsCreatedLastWeek']);
    });

    Route::prefix('tgPush')->group(function () {
        Route::get('/', [\App\Http\directions\admin\Controllers\TGPushController::class, 'index']);
    });

    Route::prefix('events')->group(function () {
        Route::post('/', [\App\Http\Controllers\EventController::class, 'handleWebhook']);
        Route::get('/{id}', [\App\Http\Controllers\EventController::class, 'getEventByBorderCrossingId']);
        Route::get('/', [\App\Http\Controllers\EventController::class, 'getAllEvents']);
        Route::delete('/{id}', [\App\Http\Controllers\EventController::class, 'deleteEvent']);
    });

    Route::prefix('typeArticle')->group(function () {
        Route::get('/', [\App\Http\articles\TypesArcticle\Controllers\TypeArticleController::class, 'index']);
    });

    Route::prefix('articles')->group(function () {
        Route::get('/', [\App\Http\articles\Controllers\ArticleController::class, 'index']);
        Route::post('/', [\App\Http\articles\Controllers\ArticleController::class, 'store']);
        Route::put('/', [\App\Http\articles\Controllers\ArticleController::class, 'edit']);
        Route::delete('/', [\App\Http\articles\Controllers\ArticleController::class, 'delete']);
        Route::get('/{id}', [\App\Http\articles\Controllers\ArticleController::class, 'show']);
        Route::get('showByDirectionId/{id}', [\App\Http\articles\Controllers\ArticleController::class, 'showByDirectionId']);
        Route::get('showByBorderCrossingId/{id}', [\App\Http\articles\Controllers\ArticleController::class, 'showByBorderCrossingId']);
    });

    Route::prefix('uploads')->group(function () {
        Route::post('/', [\App\Http\Controllers\ImageController::class, 'upload']);
    });

    Route::post('/send-message', [PredictService::class, 'sendMessage']);
});

//Route::prefix('directions')->group(function () {
//    Route::get('/', [DirectionController::class, 'index']); // GET /directions
//});
//
//Route::prefix('directions/borderCrossing')->group(function () {
//    Route::get('/', [BorderCrossingController::class, 'index']); // GET /directions/borderCrossing
//    Route::patch('/updateStatus', [BorderCrossingController::class, 'updateStatus']); // GET /directions/borderCrossing
//    Route::post('/send-photo', [TelegramController::class, 'sendPhotoToChat']);
//});
//
//Route::prefix('directions/borderCrossing')->group(function () {
//    Route::get('/cameras', [CameraController::class, 'index']); // GET /directions/borderCrossing/cameras
//});
//
//Route::prefix('directions/borderCrossing/reports')->group(function () {
//    Route::get('/last', [ReportController::class, 'getLastReports']); // GET /directions/borderCrossing/reports/last
//    Route::get('/', [ReportController::class, 'index']); // GET /directions/borderCrossing/reports
//    Route::post('/', [ReportController::class, 'store']); // POST /directions/borderCrossing/reports
//    Route::delete('/', [ReportController::class, 'destroy']); // Delete /directions/borderCrossing/reports
//    Route::get('/statistic', [ReportController::class, 'statistics']); // Get /directions/borderCrossing/reports/statistic
//    Route::get('/statisticGraph', [ReportController::class, 'statisticsGraph']); // Get /directions/borderCrossing/reports/statisticGraph
//});
//
//Route::prefix('directions/borderCrossing/queue')->group(function () {
//    Route::get('/', [\App\Http\directions\borderCrossings\CarsQueue\Controllers\CarsQueueController::class, 'index']); // GET /directions/borderCrossing/queue
//    Route::post('/', [\App\Http\directions\borderCrossings\CarsQueue\Controllers\CarsQueueController::class, 'store']); // POST /directions/borderCrossing/queue
//});
//
//Route::prefix('directions/borderCrossing/reports')->group(function () {
//    Route::get('/transports', [TransportController::class, 'index']); // GET /directions/borderCrossing/reports/transports
//});
//
//Route::prefix('currency')->group(function () {
//    Route::get('/', [\App\Http\directions\currency\Controllers\CurrencyController::class, 'index']); // GET /directions/borderCrossing/reports/transports
//});
//
//Route::post('/log', function (Request $request) {
//    $message = $request->input('message');
//    LogUtils::elasticLog($request, $message);
//    return response()->json(['status' => 'success']);
//});
//
//Route::post('/sendMessage', [\App\Http\directions\Controllers\UserActionController::class, 'sendMessage']);
//
//Route::get('/checkIsBanned', [\App\Http\directions\banUsers\Controllers\BanUserController::class, 'index']);
//Route::delete('/removeBanUser', [\App\Http\directions\banUsers\Controllers\BanUserController::class, 'destroy']);
//Route::get('/getBanUsers', [\App\Http\directions\banUsers\Controllers\BanUserController::class, 'getBanUsers']);
//
//
//Route::prefix('directions/userAction')->group(function () {
//    Route::post('/saveAction', [\App\Http\directions\Controllers\UserActionController::class, 'store']);
//    Route::post('/', [\App\Http\directions\Controllers\UserActionController::class, 'getUsersByAction']);
//    Route::get('/getCountUniqueUser', [\App\Http\directions\Controllers\UserActionController::class, 'getCountUniqueUser']);
//    Route::get('/getCountActionLastOfWeek', [\App\Http\directions\Controllers\UserActionController::class, 'getCountActionLastOfWeek']);
//    Route::get('/getCountryDailySummary', [\App\Http\directions\Controllers\UserActionController::class, 'getCountryDailySummary']);
//    Route::get('/getReportsCreatedLastWeek', [\App\Http\directions\Controllers\UserActionController::class, 'getReportsCreatedLastWeek']);
//});
//
//Route::prefix('tgPush')->group(function () {
//    Route::get('/', [\App\Http\directions\admin\Controllers\TGPushController::class, 'index']);
//});
//
//Route::prefix('events')->group(function () {
//    Route::post('/', [\App\Http\Controllers\EventController::class, 'handleWebhook']);
//    Route::get('/{id}', [\App\Http\Controllers\EventController::class, 'getEventByBorderCrossingId']);
//    Route::get('/', [\App\Http\Controllers\EventController::class, 'getAllEvents']);
//    Route::delete('/{id}', [\App\Http\Controllers\EventController::class, 'deleteEvent']);
//});
