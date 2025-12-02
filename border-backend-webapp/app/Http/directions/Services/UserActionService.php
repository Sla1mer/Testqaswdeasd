<?php

namespace App\Http\directions\Services;

use App\Http\directions\Entities\ActionTypeEnum;
use App\Http\directions\Entities\PlatformEnum;
use App\Http\directions\Entities\UserAction;
use App\Jobs\SendMessagesJob;
use App\Jobs\SendVKMessagesJob;
use App\VK\VKService;
use Carbon\Carbon;
use GeoIp2\Database\Reader;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class UserActionService
{
    public function saveAction(Request $request)
    {
        $request->validate([
            'user_id' => 'required|integer',
            'platform' => 'required|string',
            'action_type' => 'required',
        ]);

        $userAction = new UserAction();

        $userAction->user_id = $request->user_id;
        $userAction->action_type = ActionTypeEnum::fromLabel($request->action_type);
        $userAction->platform_id = PlatformEnum::fromInput($request->platform)->value;

        // Получаем IP-адрес пользователя
        $user_ip = $request->header('X-Forwarded-For');;

        // Получаем информацию о браузере и платформе
        $user_browser = $request->header('User-Agent');

        // Определяем страну по IP через MaxMind GeoLite2
        $country = null;
        $country_code = null;
        try {
            $dbPath = storage_path('app/geoip/GeoLite2-Country.mmdb');
            $reader = new Reader($dbPath);
            $record = $reader->country(explode(",", $user_ip)[0]);

            $country = $record->country->name;
            $country_code = $record->country->isoCode;
        } catch (\Exception $e) {
            info($e->getMessage());
        }

        $additional_data = [
            "ip" => $user_ip,
            "browser" => $user_browser,
            "country" => $country,
            "country_code" => $country_code
        ];

        $userAction->additional_data = $additional_data;

        $userAction->action_timestamp = Carbon::now(); // Используйте объект Carbon напрямую

        $userAction->save();
    }

    public function getReportsCreatedLastWeek()
    {
        $endDate = now('Europe/Kaliningrad')->endOfDay();
        $startDate = now('Europe/Kaliningrad')->subDays(6)->startOfDay();

        $reportActionLabels = [
            'Создал отчет по погран-переходу 3 в прямом направлении',
            'Создал отчет по погран-переходу 3 в обратном направлении',
            'Создал отчет по погран-переходу 4 в прямом направлении',
            'Создал отчет по погран-переходу 4 в обратном направлении',
            'Создал отчет по погран-переходу 5 в прямом направлении',
            'Создал отчет по погран-переходу 5 в обратном направлении',
            'Создал отчет по погран-переходу 6 в прямом направлении',
            'Создал отчет по погран-переходу 6 в обратном направлении',
            'Создал отчет по погран-переходу 7 в прямом направлении',
            'Создал отчет по погран-переходу 7 в обратном направлении',
            'Создал отчет по погран-переходу 8 в прямом направлении',
            'Создал отчет по погран-переходу 8 в обратном направлении',
            'Создал отчет по погран-переходу 9 в прямом направлении',
            'Создал отчет по погран-переходу 9 в обратном направлении',
            'Создал отчет по погран-переходу 10 в прямом направлении',
            'Создал отчет по погран-переходу 10 в обратном направлении',
        ];

        // Конвертация текстов в ID из enum
        $reportActionIds = array_filter(array_map(function ($label) {
            return ActionTypeEnum::fromLabel($label)?->value;
        }, $reportActionLabels));

        // Коллекция дат за 7 дней с нулями
        $dates = collect();
        for ($i = 0; $i < 7; $i++) {
            $date = now('Europe/Kaliningrad')->subDays(6 - $i)->format('Y-m-d');
            $dates->put($date, 0);
        }

        // Кол-во отчётов по дням
        $reportsByDay = DB::table('users_actions')
            ->selectRaw('DATE(action_timestamp) as date, COUNT(*) as reports_count')
            ->whereIn('action_type', $reportActionIds)
            ->whereBetween('action_timestamp', [$startDate, $endDate])
            ->groupBy(DB::raw('DATE(action_timestamp)'))
            ->orderBy('date')
            ->get();

        // Заполняем даты значениями (если нет записи — остаётся 0)
        foreach ($reportsByDay as $row) {
            $dates->put($row->date, $row->reports_count);
        }

        return response()->json([
            'labels' => $dates->keys()->map(fn($d) => Carbon::parse($d)->format('d.m')),
            'data'   => $dates->values(),
        ]);
    }

    public function getCountActionLastOfWeek()
    {
        $endDate = now('Europe/Kaliningrad')->endOfDay();
        $startDate = now('Europe/Kaliningrad')->subDays(6)->startOfDay();

        $borderPoints = [
            "Чернышевское" => [
                "Перешел на страницу погран направления 3",
                "Просмотрел статистику по погран-переходу 3",
                "Просмотрел прогноз по погран-переходу 3",
                "Перешел на страницу со всеми отчетами погран-перехода 3",
                "Перешел на страницу \"События\" погран-перехода 3"
            ],
            "Советск" => [
                "Перешел на страницу погран направления 4",
                "Просмотрел статистику по погран-переходу 4",
                "Просмотрел прогноз по погран-переходу 4",
                "Перешел на страницу со всеми отчетами погран-перехода 4",
                "Перешел на страницу \"События\" погран-перехода 4"
            ],
            "Каменный Лог" => [
                "Перешел на страницу погран направления 5",
                "Просмотрел статистику по погран-переходу 5",
                "Просмотрел прогноз по погран-переходу 5",
                "Перешел на страницу со всеми отчетами погран-перехода 5",
                "Перешел на страницу \"События\" погран-перехода 5"
            ],
            "Бенякони" => [
                "Перешел на страницу погран направления 6",
                "Просмотрел статистику по погран-переходу 6",
                "Просмотрел прогноз по погран-переходу 6",
                "Перешел на страницу со всеми отчетами погран-перехода 6",
                "Перешел на страницу \"События\" погран-перехода 6"
            ],
            "Мамоново II" => [
                "Перешел на страницу погран направления 7",
                "Просмотрел статистику по погран-переходу 7",
                "Просмотрел прогноз по погран-переходу 7",
                "Перешел на страницу со всеми отчетами погран-перехода 7",
                "Перешел на страницу \"События\" погран-перехода 7"
            ],
            "Багратионовск" => [
                "Перешел на страницу погран направления 8",
                "Просмотрел статистику по погран-переходу 8",
                "Просмотрел прогноз по погран-переходу 8",
                "Перешел на страницу со всеми отчетами погран-перехода 8",
                "Перешел на страницу \"События\" погран-перехода 8"
            ],
            "Брест" => [
                "Перешел на страницу погран направления 9",
                "Просмотрел статистику по погран-переходу 9",
                "Просмотрел прогноз по погран-переходу 9",
                "Перешел на страницу со всеми отчетами погран-перехода 9",
                "Перешел на страницу \"События\" погран-перехода 9"
            ],
            "Грузия" => [
                "Перешел на страницу погран направления 10",
                "Просмотрел статистику по погран-переходу 10",
                "Просмотрел прогноз по погран-переходу 10",
                "Перешел на страницу со всеми отчетами погран-перехода 10",
                "Перешел на страницу \"События\" погран-перехода 10"
            ],
        ];

        $eventActions = [
            "Перешел на страницу \"События\" погран-перехода 3",
            "Перешел на страницу \"События\" погран-перехода 4",
            "Перешел на страницу \"События\" погран-перехода 5",
            "Перешел на страницу \"События\" погран-перехода 6",
            "Перешел на страницу \"События\" погран-перехода 7",
            "Перешел на страницу \"События\" погран-перехода 8",
            "Перешел на страницу \"События\" погран-перехода 9",
            "Перешел на страницу \"События\" погран-перехода 10"
        ];

        $borderPointsIds = [];
        foreach ($borderPoints as $pointName => $labels) {
            $borderPointsIds[$pointName] = array_filter(array_map(function ($label) {
                return ActionTypeEnum::fromLabel($label)?->value;
            }, $labels));
        }
        $eventActionsIds = array_filter(array_map(function ($label) {
            return ActionTypeEnum::fromLabel($label)?->value;
        }, $eventActions));

        // Собираем полный список IDs для выборки
        $allActions = array_unique(array_merge($eventActionsIds, ...array_values($borderPointsIds)));

        // Массив дат за последние 7 дней
        $dates = [];
        for ($i = 0; $i < 7; $i++) {
            $dates[] = now('Europe/Kaliningrad')->subDays(6 - $i)->format('Y-m-d');
        }

        // Агрегация по ID действия и дате
        $rawStats = DB::table('users_actions')
            ->selectRaw('action_type, DATE(action_timestamp) as date, COUNT(*) as count')
            ->whereIn('action_type', $allActions)
            ->whereBetween('action_timestamp', [$startDate, $endDate])
            ->groupBy('action_type', DB::raw('DATE(action_timestamp)'))
            ->get();

        // Индексация для быстрых сумм
        $statMap = [];
        foreach ($rawStats as $row) {
            $statMap[$row->action_type][$row->date] = $row->count;
        }

        // Формируем результат
        $result = [
            'labels' => array_map(fn($d) => Carbon::parse($d)->format('d.m'), $dates),
            'datasets' => []
        ];

        // По каждому пункту пропуска
        foreach ($borderPointsIds as $pointName => $ids) {
            $counts = [];
            foreach ($dates as $date) {
                $sum = 0;
                foreach ($ids as $id) {
                    $sum += $statMap[$id][$date] ?? 0;
                }
                $counts[] = $sum;
            }
            $result['datasets'][] = [
                'label' => $pointName,
                'data'  => $counts,
            ];
        }

        // Для блока "События"
        $eventCounts = [];
        foreach ($dates as $date) {
            $sum = 0;
            foreach ($eventActionsIds as $id) {
                $sum += $statMap[$id][$date] ?? 0;
            }
            $eventCounts[] = $sum;
        }
        $result['datasets'][] = [
            'label' => 'События (все переходы)',
            'data'  => $eventCounts,
        ];

        return response()->json($result);
    }


    public function getCountUniqueUser()
    {
        $endDate = now('Europe/Kaliningrad')->endOfDay();
        $startDate = now('Europe/Kaliningrad')->subDays(6)->startOfDay();

        $includeActionId = ActionTypeEnum::fromLabel('Перешел на страницу Направлений')?->value;

        $usersByDay = DB::table('users_actions')
            ->selectRaw('DATE(action_timestamp) as date, COUNT(DISTINCT user_id) as unique_users')
            ->where('action_type', $includeActionId)
            ->whereBetween('action_timestamp', [$startDate, $endDate])
            ->groupBy(DB::raw('DATE(action_timestamp)'))
            ->orderBy('date')
            ->get();


        $dates = collect();
        for ($i = 0; $i < 7; $i++) {
            $date = now('Europe/Kaliningrad')->subDays(6 - $i)->format('Y-m-d');
            $dates->put($date, 0);
        }

        foreach ($usersByDay as $row) {
            $dates->put($row->date, $row->unique_users);
        }

        return response()->json([
            'labels' => $dates->keys()->map(fn($d) => \Carbon\Carbon::parse($d)->format('d.m')),
            'data' => $dates->values(),
        ]);
    }

    public function getCountryDailySummary()
    {
        $endDate = now('Europe/Kaliningrad')->endOfDay();
        $startDate = now('Europe/Kaliningrad')->subDays(6)->startOfDay();

        // Список стран для отчёта
        $countries = [
            'Russia',
            'Belarus',
            'Poland',
            'Lithuania',
            'Germany',
            'Georgia',
        ];

        // Подготовим коллекцию дат за 7 дней
        $dates = collect();
        for ($i = 0; $i < 7; $i++) {
            $date = now('Europe/Kaliningrad')->subDays(6 - $i)->format('Y-m-d');
            $dates->put($date, 0);
        }

        $includeActionId = ActionTypeEnum::fromLabel('Перешел на страницу Направлений')?->value;

        // Получаем все записи за 7 дней с нужными полями и нужным действием
        $actions = DB::table('users_actions')
            ->select([
                DB::raw('DATE(action_timestamp) as date'),
                'user_id',
                'additional_data'
            ])
            ->where('action_type', $includeActionId)
            ->whereBetween('action_timestamp', [$startDate, $endDate])
            ->get();

        // Загрузка MaxMind базы
        $dbPath = storage_path('app/geoip/GeoLite2-Country.mmdb');
        $reader = new Reader($dbPath);

        // Сбор уникальных пользователей по датам и странам
        $stat = [];
        foreach ($countries as $country) {
            foreach ($dates->keys() as $date) {
                $stat[$country][$date] = collect();
            }
        }

        foreach ($actions as $row) {
            // Парсим additional_data (json_decode безопасно для пустых/битых данных)
            $additional = [];
            if (!empty($row->additional_data)) {
                $additional = json_decode($row->additional_data, true) ?: [];
            }
            $country = $additional['country'] ?? null;
            $ip = $additional['ip'] ?? null;

            // Если страна не указана, определяем через MaxMind
            if (!$country && $ip) {
                try {
                    $record = $reader->country(explode(',', $ip)[0]);
                    $country = $record->country->name ?? null;
                } catch (\Exception $e) {
                    $country = null;
                }
            }

            // Берём только нужные страны
            if ($country && in_array($country, $countries)) {
                $stat[$country][$row->date] = $stat[$country][$row->date] ?? collect();
                $stat[$country][$row->date]->push($row->user_id);
            }
        }

        // Формируем datasets для графика
        $datasets = [];
        foreach ($countries as $country) {
            $countryCounts = $dates->keys()->map(function ($date) use ($stat, $country) {
                return isset($stat[$country][$date]) ? $stat[$country][$date]->unique()->count() : 0;
            })->values();

            $datasets[] = [
                'label' => $country,
                'data' => $countryCounts,
            ];
        }

        return response()->json([
            'labels' => $dates->keys()->map(fn($d) => \Carbon\Carbon::parse($d)->format('d.m')),
            'datasets' => $datasets,
        ]);
    }

    public function getUsersByActionType(Request $request)
    {
        // Получаем параметры из запроса
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        $includeActions = $request->input('include_actions', []);
        $excludeActions = $request->input('exclude_actions', []);
        $platform = $request->input('platform', 'telegram');

        $includeIds = [];
        foreach ($includeActions as $label) {
            if ($enum = ActionTypeEnum::fromLabel($label)) {
                $includeIds[] = $enum->value;
            }
        }

        $excludeIds = [];
        foreach ($excludeActions as $label) {
            if ($enum = ActionTypeEnum::fromLabel($label)) {
                $excludeIds[] = $enum->value;
            }
        }

        $query = DB::table('users_actions');

        if ($startDate) {
            $query->where('action_timestamp', '>=', $startDate);
        }
        if ($endDate) {
            $query->where('action_timestamp', '<=', $endDate);
        }

        if (!empty($includeActions)) {
            $query->whereIn('action_type', $includeIds);
        }

        if (!empty($excludeActions)) {
            $query->whereNotIn('action_type', $excludeIds);
        }

        $query->where('platform_id', PlatformEnum::fromInput($platform)->value);

        $userIds = $query->distinct('user_id')->pluck('user_id');

        return response()->json($userIds);
    }

//    public function sendMessage(Request $request)
//    {
//        $chatIdsJson = $request->get("users_id");
//        $chatIds = json_decode($chatIdsJson, true); // Преобразуем JSON в массив
//
////        $chatIds = array_fill(0, 1000, 747551551);
//        $countPush = $request->get("countPush");
//        $text = $request->get("text", " ");
//        $campaign_name = $request->get("campaignName", "Рекламная кампания");
//        $files = $request->file('files');
//        $platform = $request->get('platform', 'telegram');
//
//        $excludeIdsjson = $request->get('exclude_usersId');
//        $excludeIds = json_decode($excludeIdsjson, true); // Преобразуем JSON в массив
//
//        if ($excludeIds) {
//            $excludeIds = array_unique($excludeIds);
//            $result = array_diff($chatIds, $excludeIds);
//        } else $result = $chatIds;
//
//        if ($countPush && $countPush != 0) {
//            $result = array_slice($result, 0, $countPush);
//        }
//
//        if (!$campaign_name) $campaign_name = "Рекламная компания";
//
//        // Путь для сохранения файлов
//        $storagePath = public_path('files');
//        if (!file_exists($storagePath)) {
//            mkdir($storagePath, 0777, true);
//        }
//
//        // Перемещаем все файлы в папку files
//        $uploadedFiles = [];
//        if ($files) {
//            foreach ($files as $file) {
//                $fileName = $file->getClientOriginalName();
//                $file->move($storagePath, $fileName);
//                $uploadedFiles[] = $fileName;
//            }
//        }
//
//        if ($text) {
//            $text = $this->escapeMarkdown($text);
//        }
//
//        $chunks = array_chunk($result, 1000);
//
//        // Запускаем фоновую задачу
//
//        foreach ($chunks as $i => $chunk) {
//            SendMessagesJob::dispatch($chunk, count($chunk), $text, "$campaign_name" . "_" . ($i + 1), $uploadedFiles);
//        }
//
//        // Возвращаем ответ клиенту
//        return response()->json([
//            'message' => 'Процесс отправки сообщений начат.',
//        ]);
//    }

    public function sendMessage(Request $request)
    {

        $chatIdsJson = $request->get("users_id");
        $chatIds = json_decode($chatIdsJson, true);

        $countPush = $request->get("countPush");
        $text = $request->get("text", " ");
        $campaign_name = $request->get("campaignName", "Рекламная кампания");
        $files = $request->file('files');
        $platform = $request->get('platform', 'telegram');


        $excludeIdsjson = $request->get('exclude_usersId');
        $excludeIds = $excludeIdsjson ? json_decode($excludeIdsjson, true) : [];
        $excludeIds = $excludeIds ? array_unique($excludeIds) : [];

        // Оставляем только нужные id
        $finalIds = $excludeIds ? array_diff($chatIds, $excludeIds) : $chatIds;
        $finalIds = array_values($finalIds); // Не забываем переиндексировать

        // Обрезаем массив до $countPush (если нужно)
        if ($countPush && $countPush > 0) {
            $finalIds = array_slice($finalIds, 0, $countPush);
        }

        // Обработка файлов
        $storagePath = public_path('files');
        if (!file_exists($storagePath)) {
            mkdir($storagePath, 0777, true);
        }

        $uploadedFiles = [];
        if ($files) {
            if ($platform === 'vk') {
                foreach ($files as $file) {
                    $filePath = $storagePath . '/' . $file->getClientOriginalName();
                    $file->move($storagePath, $file->getClientOriginalName());
                    try {
                        $attachment = VKService::uploadAnyToVK($filePath);
                        if ($attachment) {
                            $uploadedFiles[] = $attachment;
                        }
                    } catch (\Exception $e) {
                        Log::error("Ошибка загрузки файла в VK: " . $e->getMessage());
                    } finally {
                        @unlink($filePath);
                    }
                }
            } else {
                foreach ($files as $file) {
                    $fileName = $file->getClientOriginalName();
                    $file->move($storagePath, $fileName);
                    $uploadedFiles[] = $fileName;
                }
            }
        }

        if ($text && $platform === 'telegram') {
            $text = $this->escapeMarkdown($text);
        }

        $chunks = array_chunk($finalIds, 1000);

        foreach ($chunks as $i => $chunk) {
            $jobCampaignName = $campaign_name . "_" . ($i + 1);
            if ($platform === 'vk') {
                SendVkMessagesJob::dispatch($chunk, count($chunk), $text, $jobCampaignName, $uploadedFiles);
            } else {
                SendMessagesJob::dispatch($chunk, count($chunk), $text, $jobCampaignName, $uploadedFiles);
            }
        }

        return response()->json([
            'message' => 'Процесс отправки сообщений начат.',
        ]);
    }

    private function escapeMarkdown($text)
    {
        // Экранируем символы, только если они не имеют пары
        $openSymbols = ['*', '_', '[', '(', '`'];
        $closeSymbols = ['*', '_', ']', ')', '`'];

        // Проверяем, есть ли открывающий и закрывающий символ для каждой пары
        foreach ($openSymbols as $index => $openSymbol) {
            $closeSymbol = $closeSymbols[$index];

            // Если есть открывающий, но нет закрывающего, экранируем
            if (substr_count($text, $openSymbol) > substr_count($text, $closeSymbol)) {
                $text = str_replace($openSymbol, '\\' . $openSymbol, $text);
            }

            // Если есть закрывающий, но нет открывающего, экранируем
            if (substr_count($text, $closeSymbol) > substr_count($text, $openSymbol)) {
                $text = str_replace($closeSymbol, '\\' . $closeSymbol, $text);
            }
        }

        // Экранируем другие спецсимволы, которые не попали в пары
        $otherSpecialChars = ['~', '>', '#', '+', '=', '|', '{', '}', '.', '!', '-'];
        foreach ($otherSpecialChars as $char) {
            $text = str_replace($char, '\\' . $char, $text);
        }

        return $text;
    }

}
