<?php

namespace App\Http\directions\borderCrossings\reports\Services;

use App\Http\directions\borderCrossings\Services\BorderCrossingService;
use App\Http\directions\Entities\PlatformEnum;
use App\Http\directions\Entities\PredictActions;
use App\Telegram\TelegramService;
use App\Utils\AuthorizationUtils;
use App\Utils\LogUtils;
use App\VK\VKService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class PredictService
{
    public function predict(Request $request)
    {
        $validated = $request->validate([
            'request_date' => ['required','date'],
            'border_crossing_id' => ['required','integer', "exists:bordercrossings,id"],
            'transport_id' => ['required','integer'],
            'is_flipped_direction' => ['required','integer'],
        ]);

        $response = Http::withHeaders([
            'X-API-Key' => config('app.x_api_key_predict'),
        ])->post('https://mcpconvlab.ru/predict', $validated);

        $data = $response->json();

        $predictAction = new PredictActions();

        $user = AuthorizationUtils::getUser($request->header("Authorization"));

        info($user);

        $predictAction->user_id = $user['id'];
        $predictAction->request = json_encode($validated);
        $predictAction->response = json_encode($data);
        $predictAction->platform_id = PlatformEnum::fromInput($user['platform'] ?? "telegram")->value;

        $predictAction->save();

        LogUtils::elasticLog($request, json_encode($predictAction));

        // Проверка наличия ключей перед использованием
        if (!isset($data["wait_time_start"]) || !isset($data["wait_time_end"])) {
            return response()->json(['error' => 'Invalid response from prediction API'], 500);
        }

        $hoursWaitTimeStart = floor($data["wait_time_start"] / 60);
        $minutesWaitTimeStart = $data["wait_time_start"] % 60;
        $data["wait_time_start"] = BorderCrossingService::declensionHours($hoursWaitTimeStart) . ' ' . BorderCrossingService::declensionMinutes($minutesWaitTimeStart);

        $hoursWaitTimeEnd = floor($data["wait_time_end"] / 60);
        $minutesWaitTimeEnd = $data["wait_time_end"] % 60;
        $data["wait_time_end"] = BorderCrossingService::declensionHours($hoursWaitTimeEnd) . ' ' . BorderCrossingService::declensionMinutes($minutesWaitTimeEnd);

        if (isset($data["historical_data"]) && $data["historical_data"] !== null) {
            $hoursHistoricalData = floor($data["historical_data"] / 60);
            $minutesHistoricalData = $data["historical_data"] % 60;
            $data["historical_data"] = BorderCrossingService::declensionHours($hoursHistoricalData) . ' ' . BorderCrossingService::declensionMinutes($minutesHistoricalData);
        }

        return response()->json($data);
    }

    public function sendMessage(Request $request)
    {
        $user = AuthorizationUtils::getUser($request->header("Authorization"));

        $validated = $request->validate([
            'message' => ['required', 'string', 'max:4096'],
        ]);

        if ($user['platform'] ?? "telegram" === "vk") {
            VKService::sendMessage($user['id'], $validated['message']);
        } else {
            $tg_keyboard = TelegramService::buildTelegramKeyboardShare($validated['message']);
            TelegramService::sendMessage($user['id'], $validated['message'], $tg_keyboard, "HTML");
        }

        return response()->json([
            'ok' => true,
            'message' => 'Message sent successfully'
        ]);
    }


}
