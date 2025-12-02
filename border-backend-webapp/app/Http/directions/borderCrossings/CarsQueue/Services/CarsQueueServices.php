<?php

namespace App\Http\directions\borderCrossings\CarsQueue\Services;

use App\Http\directions\borderCrossings\CarsQueue\Dto\CarsQueueDto;
use App\Http\directions\borderCrossings\CarsQueue\Entities\CarsQueue;
use App\Http\directions\borderCrossings\Services\BorderCrossingService;
use App\Telegram\TelegramService;
use App\Utils\AuthorizationUtils;
use App\Utils\LogUtils;
use App\Utils\TextFormaterUtils;
use Carbon\Carbon;
use Illuminate\Http\Request;

class CarsQueueServices
{



    public function getLastQueueByBorderCrossing(int $borderCrossingId)
    {
        $carsCountTime = Carbon::now();
        $carsCountReverseTime = Carbon::now();
        $carsTime = Carbon::now();

        // Первый запрос
        $carsCount = CarsQueue::where("border_crossing_id", $borderCrossingId)
            ->where("route_reverse", false)
            ->where('create_report_timestamp', '>=', $carsCountTime->subHours(2)) // Условие на 2 часа
            ->latest('id')
            ->first();

        // Второй запрос
        $carsCountReverse = CarsQueue::where("border_crossing_id", $borderCrossingId)
            ->where("route_reverse", true)
            ->where('create_report_timestamp', '>=', $carsCountReverseTime->subHours(2)) // То же условие для обратного маршрута
            ->latest('id')
            ->first();


        // Получаем количество
        $carsCountDto = new CarsQueueDto(
            $carsCount ? $carsCount->count . ' (' . $this->formatTimeAgo($carsCount->create_report_timestamp, $carsTime) . ')' : "Нет данных",
            $carsCountReverse ? $carsCountReverse->count . ' (' . $this->formatTimeAgo($carsCountReverse->create_report_timestamp, $carsTime) . ')' : "Нет данных"
        );

        return $carsCountDto->toArray();
    }

    // Функция для форматирования времени
    function formatTimeAgo($timestamp, $curTime)
    {
        $diffInSeconds = $curTime->diffInSeconds($timestamp);

        $hours = floor($diffInSeconds / 3600);
        $minutes = floor(($diffInSeconds % 3600) / 60);

        // Форматирование с ведущими нулями
        $formattedMinutes = sprintf('%02d', $minutes);

        return "{$hours}:{$formattedMinutes} назад";
    }

    public function createQueue(Request $request)
    {
        $request->validate([
            'border_crossing_id' => 'required|exists:bordercrossings,id',
            'count' => 'required|integer',
            'route_reverse' => 'nullable|boolean'
        ]);

        $carsQueue = new CarsQueue();

        $carsQueue->border_crossing_id = $request->border_crossing_id; // Убедитесь, что это значение получает
        $carsQueue->count = $request->count;
        $carsQueue->route_reverse = $request->route_reverse;

        $carsQueue->create_report_timestamp = Carbon::now(); // Используйте объект Carbon напрямую

        $carsQueue->save();

        LogUtils::elasticLog($request, "Указал количество машин на переходе {$request->get('border_crossing_id')}");

        $authHeader = $request->header('Authorization');
        $platform = AuthorizationUtils::getPlatform($authHeader);
        $user = AuthorizationUtils::getUser($authHeader);
        $id = $user["id"];

        if ($id !== 241666959  && $id !== 239656789 && $id !== 4283177) {
            $firstName = $user['first_name'] ?? '';

            $borderCrossing = BorderCrossingService::getBorderCrossingById($request->border_crossing_id);

            if ($request->route_reverse) {

                $to = TextFormaterUtils::countryToFlag($borderCrossing->getToCity()->getCountry()->getName());
                $temp = $to;
                $from = TextFormaterUtils::countryToFlag($borderCrossing->getFromCity()->getCountry()->getName());

                $to = $from;
                $from = $temp;
            } else {
                $to = TextFormaterUtils::countryToFlag($borderCrossing->getToCity()->getCountry()->getName());
                $from = TextFormaterUtils::countryToFlag($borderCrossing->getFromCity()->getCountry()->getName());
            }

            $text = "Создал отчет о количестве машин перед КПП $request->border_crossing_id в направлении $from \\- $to"
                . "\n\nКол\\-во машин: $request->count"
                . "\n\nFirstName: $firstName"
                . "\n\nПлатформа: $platform";
            $tg_keyboard_ban = TelegramService::buildTelegramKeyboardBanCarsQueue($id, $firstName, $platform);
            TelegramService::sendMessage(241666959, $text, $tg_keyboard_ban);

        }

        return $carsQueue;
    }
}
