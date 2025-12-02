<?php

namespace App\Http\directions\borderCrossings\reports\Services;

use App\Http\directions\borderCrossings\CarsQueue\Services\CarsQueueServices;
use App\Http\directions\borderCrossings\reports\DTO\AllReportDTO;
use App\Http\directions\borderCrossings\reports\DTO\LastReportDTO;
use App\Http\directions\borderCrossings\reports\DTO\StatisticDTO;
use App\Http\directions\borderCrossings\reports\DTO\StatisticGraphDTO;
use App\Http\directions\borderCrossings\reports\DTO\StatisticGraphTypeDTO;
use App\Http\directions\borderCrossings\reports\Entities\Report;
use App\Http\directions\borderCrossings\reports\Exceptions\TimeExpiredDeletedException;
use App\Http\directions\borderCrossings\Services\BorderCrossingService;
use App\Telegram\TelegramService;
use App\Utils\AuthorizationUtils;
use App\Utils\LogUtils;
use App\Utils\TextFormaterUtils;
use App\VK\VKService;
use Carbon\Carbon;
use DateTime;
use DateTimeZone;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ReportService
{
    private BorderCrossingService $borderCrossingService;
    private CarsQueueServices $carsQueueServices;
    private ReportStatisticService $reportStatisticService;

    /**
     * @param BorderCrossingService $borderCrossingService
     * @param CarsQueueServices $carsQueueServices
     * @param ReportStatisticService $reportStatisticService
     */
    public function __construct(BorderCrossingService $borderCrossingService, CarsQueueServices $carsQueueServices, ReportStatisticService $reportStatisticService)
    {
        $this->borderCrossingService = $borderCrossingService;
        $this->carsQueueServices = $carsQueueServices;
        $this->reportStatisticService = $reportStatisticService;
    }


    public function getLastReportByBorderCrossing(Request $request)
    {
        $borderCrossingId = (int) $request->query("borderCrossingId");

        if ($borderCrossingId == 0) throw new \ArgumentCountError("Не передан borderCrossingId");


        $reports = Report::where('border_crossing_id', $borderCrossingId)
            ->orderBy('checkpoint_exit', 'desc') // Сортировка по дате в порядке убывания
            ->limit(6) // Ограничение результата до 6 записей
            ->get(); // Получение результата

        LogUtils::elasticLog($request, "Получил последние 6 отчетов погран-перехода: ".$borderCrossingId);

        $result = $reports->map(function (Report $report) {

            $reportDTO = new LastReportDTO(
                $report->getAttributeValue("checkpoint_entry"),
                $report->getAttributeValue("checkpoint_exit"),
                $report->getAttributeValue("checkpoint_queue"),
                $report->getAttributeValue("comment"),
                $report->getAttributeValue("is_flipped_direction"),
                $report->getAttributeValue("user_id"),
                $report->getAttributeValue("time_enter_waiting_area"),
                $this->convertDiffTimeToText($report)
            );

            return $reportDTO->toArray();

        });

        return $result;
    }

    public function getAllReportByBorderCrossing(Request $request)
    {
        $borderCrossingId = (int) $request->query("borderCrossingId");
        $date = $request->query("date");

        if ($borderCrossingId == 0) throw new \ArgumentCountError("Не передан borderCrossingId");

        $query = Report::with('transport')
            ->where("border_crossing_id", $borderCrossingId)
            ->orderBy('checkpoint_exit', 'desc');

        if ($date) {
            $query->whereDate('create_report_timestamp', $date);
        } else {
            $query->limit(20);
        }

        $reports = $query->get();

        LogUtils::elasticLog($request, "Перешел на страницу со всеми отчетами по погран-переходу: " . $borderCrossingId);

        $result = $reports->map(function (Report $report) {
            $reportTimestamp = Carbon::parse($report->getAttributeValue("create_report_timestamp"));
            $diffInSeconds = now()->diffInSeconds($reportTimestamp);

            $reportDTO = new AllReportDTO(
                $report->getAttributeValue("checkpoint_entry"),
                $report->getAttributeValue("checkpoint_exit"),
                $report->getAttributeValue("checkpoint_queue"),
                strip_tags($report->getAttributeValue("comment")),
                $report->getAttributeValue("is_flipped_direction"),
                $report->getAttributeValue("id"),
                $report->transport,
                $report->getAttributeValue("user_id"),
                $report->getAttributeValue("time_enter_waiting_area"),
                $this->convertDiffTimeToText($report),
                $diffInSeconds <= 3600,
                $report->getAttributeValue("create_report_timestamp")
            );

            return $reportDTO->toArray();
        });

        return $result;
    }

    public function deleteReportById(Request $request)
    {
        $validatedData = $request->validate([
            'id' => 'required|integer|exists:reports,id',
        ]);

        $headerString = explode(" ", $request->header('Authorization'))[1];

        // Парсинг строки запроса
        parse_str($headerString, $params);

        // Декодирование параметра user
        $userData = json_decode(urldecode($params['user']), true);

        // Получение user id
        $userId = $userData['id'];

        $id = $validatedData['id'];

        LogUtils::elasticLog($request, "Удаление отчета: ". $id);

        $report = Report::find($id);

        $reportTimestamp = Carbon::parse($report->getAttributeValue("create_report_timestamp"));
        $diffInSeconds = now()->diffInSeconds($reportTimestamp);

        // Второй id - это Константина

        // 3600 - кол-во секунд в одном часе

        if ($report && ( ( ($report->getAttributeValue("user_id") == $userId) && $diffInSeconds <= 3600)
                || ($userId == 241666959 || $userId == 747551551))) {
            $report->delete();
        } else {
            LogUtils::elasticLog($request, "Истекло время удаления отчета ". $id);
            throw new TimeExpiredDeletedException("Истекло время удаления");
        }

    }

    public function createReport(Request $request)
    {
        // Валидация данных
        $request->validate([
            'border_crossing_id' => 'required|exists:bordercrossings,id',
            'transport_id' => 'required|exists:transports,id',
            'user_id' => 'required|integer',
            'checkpoint_queue' => 'nullable|date',
            'checkpoint_entry' => 'required|date',
            'checkpoint_exit' => 'required|date',
            'comment' => 'nullable|string',
            'is_flipped_direction' => 'nullable|boolean',
            'time_enter_waiting_area' => 'nullable|date',
        ]);

        // Создание экземпляра модели
        $report = new Report();

        // Заполнение модели данными из запроса
        $report->fill($request->only([
            'border_crossing_id',
            'transport_id',
            'user_id',
            'checkpoint_queue',
            'checkpoint_entry',
            'checkpoint_exit',
            'comment',
            'is_flipped_direction',
            'time_enter_waiting_area'
        ]));

        $report->create_report_timestamp = now();

        $report->save();

        LogUtils::elasticLog($request, "Создал отчет ");

        return $report;
    }

    public function sendReportPostText(Request $request)
    {
        // TODO uncomment this stroke
        if ($request->get("user_id") == 241666959 || $request->get("user_id") == 4283177 || $request->get("user_id") == 239656789) return;

        $borderCrossing = BorderCrossingService::getBorderCrossingById($request->get("border_crossing_id"));
        $plainText = $this->buildReportText($borderCrossing, $request);

        $report = new Report();
        $report->fill($request->only([
            'border_crossing_id',
            'transport_id',
            'user_id',
            'checkpoint_queue',
            'checkpoint_entry',
            'checkpoint_exit',
            'comment',
            'is_flipped_direction',
            'time_enter_waiting_area'
        ]));

        $plainText .= "\n⏳ Общее время прохождения границы: " . $this->convertDiffTimeToText($report) . "\n\n";

        $authHeader = $request->header('Authorization');
        $platform = AuthorizationUtils::getPlatform($authHeader);
        $userData = AuthorizationUtils::getUser($authHeader);
        $firstName = $userData['first_name'] ?? '';

        if ($platform === 'vma') {
            $plainText_with_link = $plainText . "Посмотреть очереди на границах: https://vk.com/app53867218";
            VKService::sendMessage($request->get("user_id"), $plainText_with_link);
        } else {
            $plainText_with_link = $plainText . "Посмотреть очереди на границах: http://t.me/bordercrossingsbot/app";
            $resultText = $this->escapeTelegramMarkdown($plainText_with_link);

            $forwardText = $this->prepareForwardText($plainText_with_link);

            $tg_keyboard = TelegramService::buildTelegramKeyboardShare($forwardText);
            TelegramService::sendMessage($request->get("user_id"), $resultText, $tg_keyboard);
        }

        $forwardText = $this->prepareForwardText($plainText_with_link);

        $tg_keyboard_ban = TelegramService::buildTelegramKeyboardBanReport($request, $firstName, $platform);
        TelegramService::sendMessage(
            241666959,
            $forwardText . "\n\n" . "FirstName: " . $firstName . "\nПлатформа: " . strtoupper($platform),
            $tg_keyboard_ban, ""
        );

//        // --- ВК ---
//        if (explode(" ", $request->header("authorization"))[0] == "vma") {
//            $plainText .= "Посмотреть очереди на границах: https://vk.com/app53867218";
//            VKService::sendMessage($request->get("user_id"), $plainText);
//            return;
//        }
//
//        // --- Telegram ---
//        $plainText .= "Посмотреть очереди на границах: http://t.me/bordercrossingsbot/app";
//
//        $resultText = $this->escapeTelegramMarkdown($plainText);
//
//        $forwardText = str_replace(
//            ["\\", "*", "[", "]"],
//            ["", "",  "",  " "],
//            $resultText
//        );
//
//        $forwardWords = explode(' ', trim($forwardText));
//        if (count($forwardWords) > 0) {
//            $first = array_shift($forwardWords);
//            $forwardText = "\n📑 $first " . implode(' ', $forwardWords) . ' ';
//        } else {
//            $forwardText = '';
//        }
//
//        $tg_keyboard = TelegramService::buildTelegramKeyboardShare($forwardText);
//        TelegramService::sendMessage($request->get("user_id"), $resultText, $tg_keyboard);
//
//        // Отправка админу действия -----------------------------------------------------------
//
//        $authHeader = $request->header('Authorization');
//        $platform = AuthorizationUtils::getPlatform($authHeader);
//        $userData = AuthorizationUtils::getUser($authHeader);
//
//        $firstName = $userData['first_name'];
//
//
//        $forwardText = str_replace("❗️Посмотреть очереди на границах", "", $forwardText);
//        $forwardText = str_replace("(http://t.me/bordercrossingsbot/app)", "", $forwardText);
//
//        $tg_keyboard_ban = TelegramService::buildTelegramKeyboardBanReport($request, $firstName, $platform);
//        TelegramService::sendMessage(241666959, $forwardText . "\n\n" . "FirstName: " . $firstName, $tg_keyboard_ban);
    }

    public function prepareForwardText($plainText)
    {
        $text = str_replace(
            ["\\", "*", "[", "]", "❗️Посмотреть очереди на границах", "(http://t.me/bordercrossingsbot/app)", "Посмотреть очереди на границах: https://vk.com/app53867218", "Посмотреть очереди на границах: http://t.me/bordercrossingsbot/app"],
            ["",  "",  "",  " ", "", "", "", ""],
            $plainText
        );

        $words = explode(' ', trim($text));
        if (count($words) > 0) {
            $first = array_shift($words);
            $text = "\n📑 $first " . implode(' ', $words) . ' ';
        } else {
            $text = '';
        }
        return $text;
    }

    function escapeTelegramMarkdown($text) {
        $replace = [
            '.' => '\\.',
            '-' => '\\-',
            '(' => '\\(',
            ')' => '\\)',
            '!' => '\\!',
            '_' => '\\_',
            '*' => '\\*',
            '[' => '\\[',
            ']' => '\\]',
            '`' => '\\`',
            '>' => '\\>',
            '#' => '\\#',
            '+' => '\\+',
            '=' => '\\=',
            '|' => '\\|',
            '{' => '\\{',
            '}' => '\\}',
            '~' => '\\~',
        ];
        return strtr($text, $replace);
    }

    public function buildReportText($borderCrossing, $request) {
        $fromCity = $borderCrossing->getFromCity();
        $toCity = $borderCrossing->getToCity();
        $isFlipped = $request->get("is_flipped_direction");

        $text = "Отчет о прохождении пограничного перехода {$fromCity->getName()} - {$toCity->getName()}\n\n";
        $text .= $isFlipped
            ? TextFormaterUtils::countryToFlag($toCity->getCountry()->getName()) . " ➡️ " . TextFormaterUtils::countryToFlag($fromCity->getCountry()->getName())
            : TextFormaterUtils::countryToFlag($fromCity->getCountry()->getName()) . " ➡️ " . TextFormaterUtils::countryToFlag($toCity->getCountry()->getName());

        $text .= "\nТранспорт: " . TextFormaterUtils::transportToEmoji($request->get("transport_id")) . "\n\n";
        $queue = $request->get("checkpoint_queue");
        if ($queue !== null) {
            $isBelarus = (!$isFlipped && $fromCity->getCountry()->getName() == "Беларусь") ||
                ($isFlipped && $toCity->getCountry()->getName() == "Беларусь");
            $isBrest = (!$isFlipped && $fromCity->getName() == "Брест") ||
                ($isFlipped && $toCity->getName() == "Брест");
            if ($isBelarus) {
                $text .= $isBrest
                    ? "Время регистрации в зоне ожидания: " . date("d.m в H:i", strtotime($queue)) . "\n"
                    : "Очередь в зону ожидания: " . date("d.m в H:i", strtotime($queue)) . "\n";
            } else {
                $text .= "Время подъезда к очереди на КПП: " . date("d.m в H:i", strtotime($queue)) . "\n";
            }
        }
        if ($time = $request->get("time_enter_waiting_area")) {
            $text .= "Въезд в зону ожидания: " . date("d.m в H:i", strtotime($time)) . "\n";
        }
        if ($entry = $request->get("checkpoint_entry")) {
            $text .= "Въезд на КПП: " . date("d.m в H:i", strtotime($entry)) . "\n";
        }
        if ($exit = $request->get("checkpoint_exit")) {
            $text .= "Выезд с КПП: " . date("d.m в H:i", strtotime($exit)) . "\n";
        }

        return $text;
    }

    public function convertDiffTime(Report $report)
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $differenceInMs = $exitTime->diff($entryTime);

        if (!is_null($report["time_enter_waiting_area"])) {

            $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));

            $differenceInMs = $exitTime->diff($enterWaitingAreaTime);
        }

        if (!is_null($report["checkpoint_queue"])) {
            $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));

            $differenceInMs = $exitTime->diff($queueTime);
        }

        // Получаем разницу в часах и минутах
        $totalHours = $differenceInMs->days * 24 + $differenceInMs->h; // Учитываем дни в часы
        $totalMinutes = $totalHours * 60 + $differenceInMs->i; // Конвертируем часы в минуты и добавляем минуты

        return $totalMinutes;
    }

    public function convertDiffTimeToText(Report $report, bool $withPreposition = false): string
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $differenceInMs = $exitTime->diff($entryTime);

        if (!is_null($report["time_enter_waiting_area"])) {

            $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));

            $differenceInMs = $exitTime->diff($enterWaitingAreaTime);
        }

        if (!is_null($report["checkpoint_queue"])) {
            $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));

            $differenceInMs = $exitTime->diff($queueTime);
        }

        // Получаем разницу в часах и минутах
        $totalHours = $differenceInMs->days * 24 + $differenceInMs->h; // Учитываем дни в часы
        $totalMinutes = $totalHours * 60 + $differenceInMs->i; // Конвертируем часы в минуты и добавляем минуты

        // Для удобства, если вам нужно вернуть только часы и минуты
        $hoursDiff = floor($totalMinutes / 60);
        $minutesDiff = $totalMinutes % 60;

        if ($hoursDiff == 0) return BorderCrossingService::declensionMinutes($minutesDiff, $withPreposition);
        if ($minutesDiff == 0) return BorderCrossingService::declensionHours($hoursDiff, $withPreposition);

        return BorderCrossingService::declensionHours($hoursDiff, $withPreposition) . ' ' . BorderCrossingService::declensionMinutes($minutesDiff, $withPreposition);
    }

    public function getStatForGraphPost(int $borderCrossingId)
    {
        $sevenDaysAgo = Carbon::now()->subDays(7);
        $currentDate = Carbon::now();

        $averageTimesPerDayCar = Report::where('transport_id', 2)
            ->where('is_flipped_direction', false)
            ->where('border_crossing_id', $borderCrossingId)
            ->whereBetween('checkpoint_exit', [$sevenDaysAgo, $currentDate])
            ->selectRaw('
        DATE(checkpoint_exit) as day,
        ROUND(AVG(
            ABS(
                CASE
                    WHEN checkpoint_queue IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, checkpoint_queue, checkpoint_exit)
                    WHEN time_enter_waiting_area IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, time_enter_waiting_area, checkpoint_exit)
                    ELSE TIMESTAMPDIFF(MINUTE, checkpoint_entry, checkpoint_exit)
                END
            )
        ) / 60, 1) as avg_time')
            ->groupBy('day')
            ->get()
            ->toArray();

        $averageTimesPerDayBus = Report::where('transport_id', 3)
            ->where('is_flipped_direction', false)
            ->where('border_crossing_id', $borderCrossingId)
            ->whereBetween('checkpoint_exit', [$sevenDaysAgo, $currentDate])
            ->selectRaw('
        DATE(checkpoint_exit) as day,
        ROUND(AVG(
            ABS(
                CASE
                    WHEN checkpoint_queue IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, checkpoint_queue, checkpoint_exit)
                    WHEN time_enter_waiting_area IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, time_enter_waiting_area, checkpoint_exit)
                    ELSE TIMESTAMPDIFF(MINUTE, checkpoint_entry, checkpoint_exit)
                END
            )
        ) / 60, 1) as avg_time')
            ->groupBy('day')
            ->get()
            ->toArray();


        $averageTimesPerDayFlippedCar = Report::where('transport_id', 2)
            ->where('is_flipped_direction', true)
            ->where('border_crossing_id', $borderCrossingId)
            ->whereBetween('checkpoint_exit', [$sevenDaysAgo, $currentDate])
            ->selectRaw('
        DATE(checkpoint_exit) as day,
        ROUND(AVG(
            ABS(
                CASE
                    WHEN checkpoint_queue IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, checkpoint_queue, checkpoint_exit)
                    WHEN time_enter_waiting_area IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, time_enter_waiting_area, checkpoint_exit)
                    ELSE TIMESTAMPDIFF(MINUTE, checkpoint_entry, checkpoint_exit)
                END
            )
        ) / 60, 1) as avg_time')
            ->groupBy('day')
            ->get()
            ->toArray();

        $averageTimesPerDayFlippedBus = Report::where('transport_id', 3)
            ->where('is_flipped_direction', true)
            ->where('border_crossing_id', $borderCrossingId)
            ->whereBetween('checkpoint_exit', [$sevenDaysAgo, $currentDate])
            ->selectRaw('
        DATE(checkpoint_exit) as day,
        ROUND(AVG(
            ABS(
                CASE
                    WHEN checkpoint_queue IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, checkpoint_queue, checkpoint_exit)
                    WHEN time_enter_waiting_area IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, time_enter_waiting_area, checkpoint_exit)
                    ELSE TIMESTAMPDIFF(MINUTE, checkpoint_entry, checkpoint_exit)
                END
            )
        ) / 60, 1) as avg_time')
            ->groupBy('day')
            ->get()
            ->toArray();

        $result = new StatisticGraphDTO(
            new StatisticGraphTypeDTO($averageTimesPerDayCar, $averageTimesPerDayBus),
            new StatisticGraphTypeDTO($averageTimesPerDayFlippedCar, $averageTimesPerDayFlippedBus)
        );

        return $result->toArray();
    }



    public function getStatisticsForGraph(Request $request)
    {
        $borderCrossingId = (int) $request->query("borderCrossingId");
        LogUtils::elasticLog($request, "Запросил статистику по напрвлению " . $borderCrossingId);

        $sevenDaysAgo = Carbon::now()->subDays(7);
        $currentDate = Carbon::now();

        $averageTimesPerDayCar = Report::where('transport_id', 2)
            ->where('is_flipped_direction', false)
            ->where('border_crossing_id', $borderCrossingId)
            ->whereBetween('checkpoint_exit', [$sevenDaysAgo, $currentDate])
            ->selectRaw('
        DATE(checkpoint_exit) as day,
        AVG(
            ABS(
                CASE
                    WHEN checkpoint_queue IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, checkpoint_queue, checkpoint_exit)
                    WHEN time_enter_waiting_area IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, time_enter_waiting_area, checkpoint_exit)
                    ELSE TIMESTAMPDIFF(MINUTE, checkpoint_entry, checkpoint_exit)
                END
            )
        ) as avg_time')
            ->groupBy('day')
            ->get()
            ->toArray();

        $averageTimesPerDayBus = Report::where('transport_id', 3)
            ->where('is_flipped_direction', false)
            ->where('border_crossing_id', $borderCrossingId)
            ->whereBetween('checkpoint_exit', [$sevenDaysAgo, $currentDate])
            ->selectRaw('
        DATE(checkpoint_exit) as day,
        AVG(
            ABS(
                CASE
                    WHEN checkpoint_queue IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, checkpoint_queue, checkpoint_exit)
                    WHEN time_enter_waiting_area IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, time_enter_waiting_area, checkpoint_exit)
                    ELSE TIMESTAMPDIFF(MINUTE, checkpoint_entry, checkpoint_exit)
                END
            )
        ) as avg_time')
            ->groupBy('day')
            ->get()
            ->toArray();


        $averageTimesPerDayFlippedCar = Report::where('transport_id', 2)
            ->where('is_flipped_direction', true)
            ->where('border_crossing_id', $borderCrossingId)
            ->whereBetween('checkpoint_exit', [$sevenDaysAgo, $currentDate])
            ->selectRaw('
        DATE(checkpoint_exit) as day,
        AVG(
            ABS(
                CASE
                    WHEN checkpoint_queue IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, checkpoint_queue, checkpoint_exit)
                    WHEN time_enter_waiting_area IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, time_enter_waiting_area, checkpoint_exit)
                    ELSE TIMESTAMPDIFF(MINUTE, checkpoint_entry, checkpoint_exit)
                END
            )
        ) as avg_time')
            ->groupBy('day')
            ->get()
            ->toArray();

        $averageTimesPerDayFlippedBus = Report::where('transport_id', 3)
            ->where('is_flipped_direction', true)
            ->where('border_crossing_id', $borderCrossingId)
            ->whereBetween('checkpoint_exit', [$sevenDaysAgo, $currentDate])
            ->selectRaw('
        DATE(checkpoint_exit) as day,
        AVG(
            ABS(
                CASE
                    WHEN checkpoint_queue IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, checkpoint_queue, checkpoint_exit)
                    WHEN time_enter_waiting_area IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, time_enter_waiting_area, checkpoint_exit)
                    ELSE TIMESTAMPDIFF(MINUTE, checkpoint_entry, checkpoint_exit)
                END
            )
        ) as avg_time')
            ->groupBy('day')
            ->get()
            ->toArray();

        $result = new StatisticGraphDTO(
            new StatisticGraphTypeDTO($averageTimesPerDayCar, $averageTimesPerDayBus),
            new StatisticGraphTypeDTO($averageTimesPerDayFlippedCar, $averageTimesPerDayFlippedBus)
        );

        return $result->toArray();


    }

    public function getStatistics(int $borderCrossingId) : StatisticDTO
    {
        $currentDayOfWeek = date('N'); // Получаем текущий день недели (1 = Пн, 7 = Вс)

        $transportData = [
            ['transport_id' => 2, 'is_flipped_direction' => false, 'label' => 'CarNotFlipped'],
            ['transport_id' => 2, 'is_flipped_direction' => true, 'label' => 'CarFlipped'],
            ['transport_id' => 3, 'is_flipped_direction' => false, 'label' => 'BusNotFlipped'],
            ['transport_id' => 3, 'is_flipped_direction' => true, 'label' => 'BusFlipped'],
        ];

        $results = [];

        foreach ($transportData as $data) {
            $reports = $this->getReports($borderCrossingId, $data['transport_id'], $data['is_flipped_direction']);

            // Если недостаточно данных, ищем по текущему дню недели
            if ($reports->count() < 3) {
                $reports = $this->getReportsByDayOfWeek($borderCrossingId, $data['transport_id'], $data['is_flipped_direction'], $currentDayOfWeek);
            }

            if ($borderCrossingId == 3) {
                $results[$data['label']] = $this->calculateMeanArithmetic(
                    $reports->map(fn($report) => $this->reportStatisticService->chernyshevskoeKybartaiStatistic($report))->filter()->toArray(), $data['label'], $borderCrossingId
                );
            }
            elseif ($borderCrossingId == 4) {
                $results[$data['label']] = $this->calculateMeanArithmetic(
                    $reports->map(fn($report) => $this->reportStatisticService->sovetskPanemueStatistic($report))->filter()->toArray(), $data['label'], $borderCrossingId
                );
            }
            elseif ($borderCrossingId == 5) {
                $results[$data['label']] = $this->calculateMeanArithmetic(
                    $reports->map(fn($report) => $this->reportStatisticService->kamenilogMedininkaiStatistic($report))->filter()->toArray(), $data['label'], $borderCrossingId
                );
            }
            elseif ($borderCrossingId == 6) {
                $results[$data['label']] = $this->calculateMeanArithmetic(
                    $reports->map(fn($report) => $this->reportStatisticService->benyakoniSalcanincaiStatistic($report))->filter()->toArray(), $data['label'], $borderCrossingId
                );
            }
            elseif ($borderCrossingId == 7) {
                $results[$data['label']] = $this->calculateMeanArithmetic(
                    $reports->map(fn($report) => $this->reportStatisticService->mamonovoGrzechotkiStatistic($report))->filter()->toArray(), $data['label'], $borderCrossingId
                );
            } elseif ($borderCrossingId == 8) {
                $results[$data['label']] = $this->calculateMeanArithmetic(
                    $reports->map(fn($report) => $this->reportStatisticService->bagratBezledyStatistic($report))->filter()->toArray(), $data['label'], $borderCrossingId
                );
            } elseif ($borderCrossingId == 9) {
                $results[$data['label']] = $this->calculateMeanArithmetic(
                    $reports->map(fn($report) => $this->reportStatisticService->brestTerespolStatistic($report))->filter()->toArray(), $data['label'], $borderCrossingId
                );
            } elseif ($borderCrossingId == 10) {
                $results[$data['label']] = $this->calculateMeanArithmetic(
                    $reports->map(fn($report) => $this->reportStatisticService->verkhniLarsDaryaliStatistic($report))->filter()->toArray(), $data['label'], $borderCrossingId
                );
            } else {
                $results[$data['label']] = $this->calculateMeanArithmetic(
                    $reports->map(fn($report) => $this->calculatePassageTime($report))->filter()->toArray(), $data['label'], $borderCrossingId
                );
            }

        }

//        $time = explode(" ", $this->reportService->getStatistics($borderCrossing, true));
//
//        $hours = $hours + (int)$time[0];
//        $minutes = $minutes + (int)$time[1];

        $result = new StatisticDTO(
            $results['CarNotFlipped'] ?? 'Нет информации',
            $results['CarFlipped'] ?? 'Нет информации',
            $results['BusNotFlipped'] ?? 'Нет информации',
            $results['BusFlipped'] ?? 'Нет информации'
        );

        return $result;
    }

    private function getReports($borderCrossingId, $transportId, $isFlippedDirection)
    {
        return Report::where('border_crossing_id', $borderCrossingId)
            ->where('transport_id', $transportId)
            ->where('is_flipped_direction', $isFlippedDirection)
            ->orderBy('checkpoint_exit', 'desc')
            ->limit(3)
            ->get();
    }

    private function getReportsByDayOfWeek($borderCrossingId, $transportId, $isFlippedDirection, $dayOfWeek)
    {
        return Report::where('border_crossing_id', $borderCrossingId)
            ->where('transport_id', $transportId)
            ->where('is_flipped_direction', $isFlippedDirection)
            ->whereRaw('DAYOFWEEK(checkpoint_exit) = ?', [$dayOfWeek])
            ->orderBy('checkpoint_exit', 'desc')
            ->limit(10)
            ->get();
    }

    private function calculatePassageTime($report)
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $difference = $exitTime->diff($entryTime);

        if ($report["border_crossing_id"] == 5 || $report["border_crossing_id"] == 6 || ($report["border_crossing_id"] == 9 && !$report["is_flipped_direction"])) {
            switch ($report["border_crossing_id"]) {
                case 5:
                    $data = Cache::get("kameni_log");
                    break;
                case 6:
                    $data = Cache::get("benyakoni");
                    break;
                case 9:
                    $data = Cache::get("brest");
                    break;
            }

            try {

                info("BORD", [$report["border_crossing_id"]]);
                info("BORD", [$report["transport_id"]]);

                if ($report["border_crossing_id"] == 9 && !$report["is_flipped_direction"]) {
                    if ($data == null) {
                        throw new \Exception("Data is null");
                    }

                    $cache = explode(' ', $data->getTime());

                    info("dadadadadadad cache", [$cache]);

                    if (($cache[0] == "0" && $cache[2] == "0") || $report["transport_id"] !== 2) {
                        Log::info("CACHE " . $data->getTime());


                        if (!is_null($report["time_enter_waiting_area"])) {
                            $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));
                            $difference = $exitTime->diff($enterWaitingAreaTime);
                        }

                        if (!is_null($report["checkpoint_queue"])) {
                            $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));
                            $difference = $exitTime->diff($queueTime);
                        }
                    }
                } else {
                    $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($report["border_crossing_id"])["carCountReverse"];

                    if ($carsQueue == "Нет данных") {
                        if ($data == null) {
                            throw new \Exception("Data is null");
                        }

                        $cache = explode(' ', $data->getTime());

                        info("dadadadadadad cache", [$cache]);

                        if (($cache[0] == "0" && $cache[2] == "0") || $report["transport_id"] !== 2) {
                            Log::info("CACHE " . $data->getTime());


                            if (!is_null($report["time_enter_waiting_area"])) {
                                $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));
                                $difference = $exitTime->diff($enterWaitingAreaTime);
                            }

                            if (!is_null($report["checkpoint_queue"])) {
                                $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));
                                $difference = $exitTime->diff($queueTime);
                            }
                        }
                    }

                }

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {

                if (!is_null($report["time_enter_waiting_area"])) {
                    $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));
                    $difference = $exitTime->diff($enterWaitingAreaTime);
                }

                if (!is_null($report["checkpoint_queue"])) {
                    $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));
                    $difference = $exitTime->diff($queueTime);
                }

                Log::error($exception->getMessage());

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            }
        }

        if ($report["border_crossing_id"] == 7 || $report["border_crossing_id"] == 9 || $report["border_crossing_id"] == 8) {
            switch ($report["border_crossing_id"]) {
                case 7:
                    $data = Cache::get("grzechotki");
                    break;
                case 8:
                    $data = Cache::get("bezledy");
                    break;
                case 9:
                    $data = Cache::get("terespol");
                    break;
            }

            try {

                if ($report["transport_id"] == 2) {

                    $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($report["border_crossing_id"])["carCountReverse"];

                    if ($carsQueue == "Нет данных") {
                        if ($data == null) {
                            throw new \Exception("Data is null");
                        }

                        if ($data->getTimeAutoFormatString() == "")  throw new \Exception("Data is nulllllllllll");

                        $polandTimeCar = explode(':', $data->getTimeAutoFormatString());

                        if ($polandTimeCar[0] == "0" && $polandTimeCar[1] == "0") {
                            if (!is_null($report["time_enter_waiting_area"])) {
                                $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));
                                $difference = $exitTime->diff($enterWaitingAreaTime);
                            }

                            if (!is_null($report["checkpoint_queue"])) {
                                $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));
                                $difference = $exitTime->diff($queueTime);
                            }
                        }
                    }


                } elseif ($report["transport_id"] == 3) {
                    if ($data == null) {
                        throw new \Exception("Data is null");
                    }

                    if ($data->getTimeBusFormatString() == "")  throw new \Exception("Data is null");


                    $polandTimeBus = explode(':', $data->getTimeBusFormatString());

                    if ($polandTimeBus[0] == "0" && $polandTimeBus[1] == "0") {
                        if (!is_null($report["time_enter_waiting_area"])) {
                            $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));
                            $difference = $exitTime->diff($enterWaitingAreaTime);
                        }

                        if (!is_null($report["checkpoint_queue"])) {
                            $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));
                            $difference = $exitTime->diff($queueTime);
                        }
                    }
                } else {
                    if (!is_null($report["time_enter_waiting_area"])) {
                        $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));
                        $difference = $exitTime->diff($enterWaitingAreaTime);
                    }

                    if (!is_null($report["checkpoint_queue"])) {
                        $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));
                        $difference = $exitTime->diff($queueTime);
                    }
                }

            } catch (\Exception $exception) {
                if (!is_null($report["time_enter_waiting_area"])) {
                    $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));
                    $difference = $exitTime->diff($enterWaitingAreaTime);
                }

                if (!is_null($report["checkpoint_queue"])) {
                    $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));
                    $difference = $exitTime->diff($queueTime);
                }

                Log::error($exception->getMessage());

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            }
        }


        // Получаем разницу в минутах
        return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;
    }

    private function calculateMeanArithmetic($times, $label, $borderCrossingId)
    {
        if (empty($times)) {
            return "Нет информации";
        }

        $result = 0;
        foreach ($times as $time) {
            $result = $result + $time;
        }

        $result = $result / 3.0;

//        $result = ($times[0] + $times[1] + $times[2]) / 3.0;

        $hours = floor($result / 60);
        $minutes = $result % 60;


        if ($label == "CarNotFlipped") {
            if ($borderCrossingId == 5 || $borderCrossingId == 6 || $borderCrossingId == 9) {
                switch ($borderCrossingId) {
                    case 5:
                        $data = Cache::get("kameni_log");
                        break;
                    case 6:
                        $data = Cache::get("benyakoni");
                        break;
                    case 9:
                        $data = Cache::get("brest");
                        break;
                }

                try {

                    if ($data == null) {
                        throw new \Exception("Data is null");
                    }

                    $cache = explode(' ', $data->getTime());

                    if (count($cache) == 4) {
                        $hours = $hours + (int) $cache[0];
                        $minutes = $minutes + (int) $cache[2];
                    } else if (str_contains($cache[1], "мин")){
                        $minutes = $minutes + (int) $cache[0];
                    } else {
                        $hours = $hours + (int) $cache[0];
                    }

//                    $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing(null, $borderCrossingId)["carCount"];
//
//                    // PL - BY
//                    // LT - BY
//                    if ($borderCrossingId == 6) {
//                        $result = $result + intval($carsQueue) / 35;
//                    } else if ($borderCrossingId == 5) {
//                        $result = $result + intval($carsQueue) / 20;
//                    } else {
//                        $result = $result + intval($carsQueue) / 15;
//                    }
//
//                    $hours = floor($result / 60);
//                    $minutes = $result % 60;

                    if ($minutes >= 60) {
                        $hours += (int) ($minutes / 60); // Прибавляем к часам
                        $minutes = $minutes % 60; // Остаток минут
                    }

                } catch (\Exception $exception) {
                    Log::error($exception->getMessage());
                    return BorderCrossingService::declensionHours($hours) . ' ' . BorderCrossingService::declensionMinutes($minutes);

                }
            } else {
                try {
                    if ($borderCrossingId == 8) {
                        $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($borderCrossingId)["carCount"];

                        if ($carsQueue == "Нет данных") { throw new \Exception("Data carQueue bagrat - isRevererse = false is absend. Time calculate standart alghoritm");}

                        $result = $result + (intval($carsQueue) / 11) * 60;

                        $hours = floor($result / 60);
                        $minutes = $result % 60;
                    }
                    elseif ($borderCrossingId == 7) {
                        $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($borderCrossingId)["carCount"];

                        if ($carsQueue == "Нет данных") { throw new \Exception("Data carQueue mamonovo - isRevererse = false is absend. Time calculate standart alghoritm");}

                        $result = $result + (intval($carsQueue) / 16) * 60;

                        $hours = floor($result / 60);
                        $minutes = $result % 60;
                    }
                } catch (\Exception $exception) {
                    Log::error($exception->getMessage());
                    return BorderCrossingService::declensionHours($hours) . ' ' . BorderCrossingService::declensionMinutes($minutes);

                }
            }

            return BorderCrossingService::declensionHours($hours) . ' ' . BorderCrossingService::declensionMinutes($minutes);
        }

        if ($label == "CarFlipped") {
            if ($borderCrossingId == 7 || $borderCrossingId == 9 || $borderCrossingId == 8) {
                switch ($borderCrossingId) {
                    case 7:
                        $data = Cache::get("grzechotki");
                        break;
                    case 8:
                        $data = Cache::get("bezledy");
                        break;
                    case 9:
                        $data = Cache::get("terespol");
                        break;
                }

                try {



                    if ($borderCrossingId == 9) {
                        $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($borderCrossingId)["carCountReverse"];


                        if ($carsQueue != "Нет данных") {
                            $result = $result + (intval($carsQueue) / 27) * 60;

//                            if ($borderCrossingId == 6) {
//                                $result = $result + (intval($carsQueue) / 15) * 60;
//                            } else if ($borderCrossingId == 5) {
//                                $result = $result + (intval($carsQueue) / 20) * 60;
//                            } else {
//                                $result = $result + (intval($carsQueue) / 35) * 60;
//                            }

                            $hours = floor($result / 60);
                            $minutes = $result % 60;
                        } else {
                            if ($data == null) {
                                throw new \Exception("Data is null пороророро");
                            }

                            Log::info($data->getTimeAutoFormatString());

                            if ($data->getTimeAutoFormatString() == "") throw new \Exception("Data is null");

                            $polandTimeCar = explode(':', $data->getTimeAutoFormatString());

                            if (count($polandTimeCar) < 2) throw new Exception("Data is absend");

                            $polandTime = ((int) $polandTimeCar[0] * 60 + (int) $polandTimeCar[1]) * 1.5;

                            $hours = $hours + $polandTime / 60;
                            $minutes = $minutes + $polandTime % 60;
                        }

                        // PL - BY
                    // LT - BY
//                    if ($borderCrossingId == 6) {
//                        $result = $result + intval($carsQueue) / 15;
//                    } else if ($borderCrossingId == 5) {
//                        $result = $result + intval($carsQueue) / 20;
//                    } else {
//                        $result = $result + intval($carsQueue) / 35;
//                    }


                    } else {

                        if ($borderCrossingId == 8) {
                            $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($borderCrossingId)["carCountReverse"];

                            if ($carsQueue == "Нет данных") { throw new \Exception("Data carQueue bagrat is absend. Time calculate standart alghoritm");}

                            $result = $result + (intval($carsQueue) / 9) * 60;

                            $hours = floor($result / 60);
                            $minutes = $result % 60;
                        }
                        elseif ($borderCrossingId == 7) {
                            $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($borderCrossingId)["carCountReverse"];

                            if ($carsQueue == "Нет данных") { throw new \Exception("Data carQueue mamonovo is absend. Time calculate standart alghoritm");}

                            $result = $result + (intval($carsQueue) / 17) * 60;

                            $hours = floor($result / 60);
                            $minutes = $result % 60;
                        } else {
                            if ($data == null) {
                                throw new \Exception("Data is null пороророро");
                            }

                            Log::info($data->getTimeAutoFormatString());

                            if ($data->getTimeAutoFormatString() == "") throw new \Exception("Data is null");

                            $polandTimeCar = explode(':', $data->getTimeAutoFormatString());

                            if (count($polandTimeCar) < 2) throw new Exception("Data is absend");

                            $polandTime = ((int) $polandTimeCar[0] * 60 + (int) $polandTimeCar[1]) * 1.5;

                            $hours = $hours + $polandTime / 60;
                            $minutes = $minutes + $polandTime % 60;
                        }

                    }


                    if ($minutes >= 60) {
                        $hours += (int) ($minutes / 60); // Прибавляем к часам
                        $minutes = $minutes % 60; // Остаток минут
                    }

                } catch (\Exception $exception) {
                    Log::error($exception->getMessage());
                    Log::info($hours);
                    Log::info($minutes);
                    return BorderCrossingService::declensionHours($hours) . ' ' . BorderCrossingService::declensionMinutes($minutes);

                }
            } else if ($borderCrossingId == 5 || $borderCrossingId == 6) {
                $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($borderCrossingId)["carCountReverse"];

                if ($borderCrossingId == 6) {
                    $result = $result + (intval($carsQueue) / 12) * 60;
                } else if ($borderCrossingId == 5) {
                    $result = $result + (intval($carsQueue) / 16) * 60;
                }

                $hours = floor($result / 60);
                $minutes = $result % 60;

            }

            return BorderCrossingService::declensionHours($hours) . ' ' . BorderCrossingService::declensionMinutes($minutes);

        }

        if ($label == "BusFlipped") {
            if ($borderCrossingId == 7 || $borderCrossingId == 9 || $borderCrossingId == 8) {
                switch ($borderCrossingId) {
                    case 7:
                        $data = Cache::get("grzechotki");
                        break;
                    case 8:
                        $data = Cache::get("bezledy");
                        break;
                    case 9:
                        $data = Cache::get("terespol");
                        break;
                }

                try {
                    if ($data == null) {
                        throw new \Exception("Data is null");
                    }

                    $polandTimeCar = explode(':', $data->getTimeBusFormatString());

                    $polandTime = ((int) $polandTimeCar[0] * 60 + (int) $polandTimeCar[1]) * 1.5;

                    $hours = $hours + $polandTime / 60;
                    $minutes = $minutes + $polandTime % 60;

                    if ($minutes >= 60) {
                        $hours += (int) ($minutes / 60); // Прибавляем к часам
                        $minutes = $minutes % 60; // Остаток минут
                    }

                } catch (\Exception $exception) {
                    Log::error($exception->getMessage());

                    return BorderCrossingService::declensionHours($hours) . ' ' . BorderCrossingService::declensionMinutes($minutes);
                }
            }

            return BorderCrossingService::declensionHours($hours) . ' ' . BorderCrossingService::declensionMinutes($minutes);

        }

        return BorderCrossingService::declensionHours($hours) . ' ' . BorderCrossingService::declensionMinutes($minutes);
    }

    public function statForDayOfTheWeekAll(): void
    {
        $today = Carbon::now();

        // dayOfWeek: 0..6, MySQL DAYOFWEEK: 1..7 (1 = вс)
        $dayOfWeek = $today->dayOfWeek;
        $nextCarbonDow = ($dayOfWeek + 1) % 7;           // 0..6
        $mysqlNext = $nextCarbonDow === 0 ? 1 : $nextCarbonDow + 1; // 1..7

        $fourWeeksAgo = Carbon::now()->subWeeks(4)->startOfWeek();

        // Конфиг секций: заголовок стран + список переходов
        $sections = [
            [
                'crossings' => [
                    ['id' => 7, 'name' => 'Мамоново II - Grzechotki', 'fromFlag' => '🇷🇺', 'toFlag' => '🇵🇱'],
                    ['id' => 8, 'name' => 'Багратионовск - Bezledy',  'fromFlag' => '🇷🇺', 'toFlag' => '🇵🇱'],
                ],
            ],
            [
                'crossings' => [
                    ['id' => 9, 'name' => 'Брест - Terespol', 'fromFlag' => '🇧🇾', 'toFlag' => '🇵🇱'],
                ],
            ],
            [
                'crossings' => [
                    ['id' => 5, 'name' => 'Каменный Лог - Medininkai', 'fromFlag' => '🇧🇾', 'toFlag' => '🇱🇹'],
//                    ['id' => 6, 'name' => 'Бенякони - Šalčininkai',    'fromFlag' => '🇧🇾', 'toFlag' => '🇱🇹'],
                ],
            ],
            [
                'crossings' => [
                    ['id' => 10, 'name' => 'Верхний Ларс - Дарьяли', 'fromFlag' => '🇷🇺', 'toFlag' => '🇬🇪'],
                ],
            ],
        ];

        // Карта названий дней недели под MySQL DAYOFWEEK
        $daysOfWeek = [
            2 => 'понедельник',
            3 => 'вторник',
            4 => 'среду',
            5 => 'четверг',
            6 => 'пятницу',
            7 => 'субботу',
            1 => 'воскресенье',
        ];
        $nextDayName = $daysOfWeek[$mysqlNext] ?? 'ближайший день';

        // Хелпер: собрать коллекцию по нескольким полям через union
        $unionByFields = function ($baseQuery, array $fields) use ($mysqlNext, $fourWeeksAgo, $today) {
            $q = null;
            foreach ($fields as $idx => $f) {
                $cur = (clone $baseQuery)
                    ->whereRaw("DAYOFWEEK($f) = ?", [$mysqlNext])
                    ->whereBetween($f, [$fourWeeksAgo, $today]);
                $q = $idx === 0 ? $cur : $q->union($cur);
            }
            return $q ? $q->get() : collect();
        };

        // Хелперы конверта
        $bestAsc = fn($c) => $c->sortBy(fn(Report $r) => $this->convertDiffTime($r))->first();
        $bestDesc = fn($c) => $c->sortByDesc(fn(Report $r) => $this->convertDiffTime($r))->first();

        // Хелпер формата “тип + диапазон + (окно)”
        $formatRange = function ($minRep, $maxRep, string $icon) {
            if ($minRep && $maxRep && $minRep !== $maxRep) {
                $left = $this->convertDiffTimeToText($minRep, true);
                $right = $this->convertDiffTimeToText($maxRep, true);
                $best = $this->getTimeInterval($minRep);
                return "{$icon} {$left} – {$right} ({$best})";
            }
            if ($maxRep) {
                $val = $this->convertDiffTimeToText($maxRep, false);
                $best = $this->getTimeInterval($maxRep);
                return "{$icon} {$val} ({$best})";
            }
            return null;
        };

        // Сборка итогового текста
        $lines = [];
        $lines[] = "Если вы планируете путешествие в ближайшее время, представляем актуальную статистику за {$nextDayName} 📊";
        $lines[] = "Данные представлены в формате: тип транспорта; диапазон времени (рекомендуемый час прибытия на пограничный переход)";

        foreach ($sections as $section) {
            foreach ($section['crossings'] as $c) {
                $borderCrossingId = $c['id'];
                $fromFlag = $c['fromFlag'];
                $toFlag = $c['toFlag'];

                // Базовые запросы
                $baseCarForward = Report::where('border_crossing_id', $borderCrossingId)->where('transport_id', 2)->where('is_flipped_direction', false);
                $baseCarReverse = Report::where('border_crossing_id', $borderCrossingId)->where('transport_id', 2)->where('is_flipped_direction', true);
                $baseBusForward = Report::where('border_crossing_id', $borderCrossingId)->where('transport_id', 3)->where('is_flipped_direction', false);
                $baseBusReverse = Report::where('border_crossing_id', $borderCrossingId)->where('transport_id', 3)->where('is_flipped_direction', true);

                // Поля для union (как в вашем коде)
                $carForwardFields = in_array($borderCrossingId, [9,5,6], true)
                    ? ['time_enter_waiting_area','checkpoint_entry']
                    : ['checkpoint_queue','checkpoint_entry'];
                $carReverseFields = ['checkpoint_entry','checkpoint_queue'];

                $busEnabled = in_array($borderCrossingId, [9,5,6,7], true);
                $busFields = ['checkpoint_queue','checkpoint_entry'];

                // Выборки
                $carForward = $unionByFields($baseCarForward, $carForwardFields);
                $carReverse = $unionByFields($baseCarReverse, $carReverseFields);
                $busForward = $busEnabled ? $unionByFields($baseBusForward, $busFields) : collect();
                $busReverse = $busEnabled ? $unionByFields($baseBusReverse, $busFields) : collect();

                // Экстремумы
                $minCar = $carForward->isEmpty() ? null : $bestAsc($carForward);
                $maxCar = $carForward->isEmpty() ? null : $bestDesc($carForward);
                $minCarR = $carReverse->isEmpty() ? null : $bestAsc($carReverse);
                $maxCarR = $carReverse->isEmpty() ? null : $bestDesc($carReverse);

                $minBus = $busForward->isEmpty() ? null : $bestAsc($busForward);
                $maxBus = $busForward->isEmpty() ? null : $bestDesc($busForward);
                $minBusR = $busReverse->isEmpty() ? null : $bestAsc($busReverse);
                $maxBusR = $busReverse->isEmpty() ? null : $bestDesc($busReverse);

                // Заголовок перехода
                $lines[] = "\n" . $c['name'] . "\n———————————————\n";

                // Прямое направление
                $dirForward = "{$fromFlag}➡️{$toFlag}";
                $carLine = $formatRange($minCar, $maxCar, '🚘');
                $busLine = $busEnabled ? $formatRange($minBus, $maxBus, '🚌') : null;

                if ($carLine) $lines[] = "{$dirForward} {$carLine}";
                if ($busLine) $lines[] = "{$dirForward} {$busLine}";

                // Обратное направление
                $dirReverse = "{$toFlag}➡️{$fromFlag}";
                $carLineR = $formatRange($minCarR, $maxCarR, '🚘');
                $busLineR = $busEnabled ? $formatRange($minBusR, $maxBusR, '🚌') : null;

                if ($carLineR) $lines[] = "{$dirReverse} {$carLineR}";
                if ($busLineR) $lines[] = "{$dirReverse} {$busLineR}";
            }
        }

        $lines[] = "\n\n‼️ Важно: учитывайте возможные отклонения из-за праздников, каникул и непредвиденных ситуаций на границе.";
        $text = implode("\n", array_filter($lines, fn($v) => $v !== null && $v !== ''));

        $ownerId = '-231722237';
        $token   = config('app.vk_api_key');
        $apiVer  = '5.199';

        $response = Http::asForm()->post('https://api.vk.ru/method/wall.post', [
            'owner_id'   => $ownerId,
            'from_group' => 1,
            'message'    => $text,
            'access_token' => $token,
            'v'          => $apiVer,
        ]);

        if ($response->successful()) {
            $data = $response->json();
            if (isset($data['error'])) {
                info('VK wall.post error', $data['error']);
            } else {
                info('VK post published', $data['response'] ?? []);
            }
        } else {
            info('HTTP error posting to VK', ['status' => $response->status(), 'body' => $response->body()]);
        }
    }


    public function statForDayOfTheWeek($borderCrossingId, $nameChannel )
    {

        $today = Carbon::now();

// Определяем день недели (1 - понедельник, 7 - воскресенье) для MySQL
        $dayOfWeek = $today->dayOfWeek; // 0 = воскресенье, 1 = понедельник, ..., 6 = суббота

// Рассчитываем следующий день недели (например, если сегодня понедельник, то это вторник)
// Преобразуем из формата Carbon в формат MySQL (где 1 - воскресенье, 2 - понедельник и т.д.)
        $nextDayOfWeek = ($dayOfWeek % 7) + 2; // Если сегодня воскресенье (0), то следующий день будет понедельник (1) и т.д.

// Корректируем, если $nextDayOfWeek стало 8 (например, если сегодня суббота, то это будет 8, что не существует в MySQL)
        if ($nextDayOfWeek > 7) {
            $nextDayOfWeek = 1; // Если больше 7, возвращаем к воскресенью (1)
        }

// Рассчитываем диапазон из 4 недель назад
        $fourWeeksAgo = Carbon::now()->subWeeks(4)->startOfWeek();


        if ($borderCrossingId == 9 || $borderCrossingId == 5 || $borderCrossingId == 6) {

            // -------------------------------

            // Первый запрос для фильтрации по time_enter_waiting_area
            $reportsTimeEnterWaitingArea = Report::where('border_crossing_id', $borderCrossingId)
                ->where('transport_id', 2)
                ->where('is_flipped_direction', false)
                ->whereRaw('DAYOFWEEK(time_enter_waiting_area) = ?', [$nextDayOfWeek])
                ->whereBetween('time_enter_waiting_area', [$fourWeeksAgo, $today]);

            // Второй запрос для фильтрации по checkpoint_entry
            $reportsCheckpointEntry = Report::where('border_crossing_id', $borderCrossingId)
                ->where('transport_id', 2)
                ->where('is_flipped_direction', false)
                ->whereRaw('DAYOFWEEK(checkpoint_entry) = ?', [$nextDayOfWeek])
                ->whereBetween('checkpoint_entry', [$fourWeeksAgo, $today]);

            // Объединяем два запроса и удаляем дубликаты
            $reportsCar = $reportsTimeEnterWaitingArea->union($reportsCheckpointEntry)
                ->get();

            // -------------------------------
        } else {

            // -------------------------------


            // Первый запрос для фильтрации по checkpoint_queue
            $reportsCheckpointQueue = Report::where('border_crossing_id', $borderCrossingId)
                ->where('transport_id', 2)
                ->where('is_flipped_direction', false)
                ->whereRaw('DAYOFWEEK(checkpoint_queue) = ?', [$nextDayOfWeek])
                ->whereBetween('checkpoint_queue', [$fourWeeksAgo, $today]);

            // Второй запрос для фильтрации по checkpoint_entry
            $reportsCheckpointEntry = Report::where('border_crossing_id', $borderCrossingId)
                ->where('transport_id', 2)
                ->where('is_flipped_direction', false)
                ->whereRaw('DAYOFWEEK(checkpoint_entry) = ?', [$nextDayOfWeek])
                ->whereBetween('checkpoint_entry', [$fourWeeksAgo, $today]);

            // Объединяем два запроса и удаляем дубликаты
            $reportsCar = $reportsCheckpointQueue->union($reportsCheckpointEntry)
                ->get();

            // -------------------------------
        }

        // -------------------------------

        $reportsCarReverseCheckpointQueue = Report::where('border_crossing_id', $borderCrossingId)
            ->where('transport_id', 2)
            ->where('is_flipped_direction', true)
            ->whereRaw('DAYOFWEEK(checkpoint_queue) = ?', [$nextDayOfWeek])
            ->whereBetween('checkpoint_queue', [$fourWeeksAgo, $today]);

        // Второй запрос для фильтрации по checkpoint_entry
        $reportsCarReverseCheckpointEntry = Report::where('border_crossing_id', $borderCrossingId)
            ->where('transport_id', 2)
            ->where('is_flipped_direction', true)
            ->whereRaw('DAYOFWEEK(checkpoint_entry) = ?', [$nextDayOfWeek])
            ->whereBetween('checkpoint_entry', [$fourWeeksAgo, $today]);

        // Объединяем два запроса и удаляем дубликаты
        $reportsCarReverse = $reportsCarReverseCheckpointEntry->union($reportsCarReverseCheckpointQueue)
            ->get();

        // -------------------------------

        $maxReportBus = null;
        $minReportBus = null;
        $minReportBusReverse = null;
        $maxReportBusReverse = null;

        if ($borderCrossingId == 9 || $borderCrossingId == 5 || $borderCrossingId == 6 || $borderCrossingId == 7) {

            // -------------------------------

            $reportsBusCheckpointQueue = Report::where('border_crossing_id', $borderCrossingId)
                ->where('transport_id', 3)
                ->where('is_flipped_direction', false)
                ->whereRaw('DAYOFWEEK(checkpoint_queue) = ?', [$nextDayOfWeek])
                ->whereBetween('checkpoint_queue', [$fourWeeksAgo, $today]);

            $reportsBusCheckpointEntry = Report::where('border_crossing_id', $borderCrossingId)
                ->where('transport_id', 3)
                ->where('is_flipped_direction', false)
                ->whereRaw('DAYOFWEEK(checkpoint_entry) = ?', [$nextDayOfWeek])
                ->whereBetween('checkpoint_entry', [$fourWeeksAgo, $today]);

            $reportsBus = $reportsBusCheckpointEntry->union($reportsBusCheckpointQueue)
                ->get();

            // -------------------------------

            $reportsBusReverseCheckpointQueue = Report::where('border_crossing_id', $borderCrossingId)
                ->where('transport_id', 3)
                ->where('is_flipped_direction', true)
                ->whereRaw('DAYOFWEEK(checkpoint_queue) = ?', [$nextDayOfWeek])
                ->whereBetween('checkpoint_queue', [$fourWeeksAgo, $today]);

            $reportsBusReverseCheckpointEntry = Report::where('border_crossing_id', $borderCrossingId)
                ->where('transport_id', 3)
                ->where('is_flipped_direction', true)
                ->whereRaw('DAYOFWEEK(checkpoint_entry) = ?', [$nextDayOfWeek])
                ->whereBetween('checkpoint_entry', [$fourWeeksAgo, $today]);

            $reportsBusReverse = $reportsBusReverseCheckpointQueue->union($reportsBusReverseCheckpointEntry)
                ->get();

            $minReportBus = $reportsBus->sortBy(function (Report $report) {
                return $this->convertDiffTime($report); // Сортируем по времени
            })->first();

            $maxReportBus = $reportsBus->sortByDesc(function (Report $report) {
                return $this->convertDiffTime($report);
            })->first();

            $minReportBusReverse = $reportsBusReverse->sortBy(function (Report $report) {
                return $this->convertDiffTime($report);
            })->first();

            $maxReportBusReverse = $reportsBusReverse->sortByDesc(function (Report $report) {
                return $this->convertDiffTime($report);
            })->first();
        }


        // Получаем отчет с минимальным временем
        $minReportCar = $reportsCar->sortBy(function (Report $report) {
            return $this->convertDiffTime($report); // Сортируем по времени
        })->first(); // Берем первый элемент после сортировки (с минимальным временем)

        // Получаем отчет с максимальным временем
        $maxReportCar = $reportsCar->sortByDesc(function (Report $report) {
            return $this->convertDiffTime($report); // Сортируем по времени (по убыванию)
        })->first(); // Берем первый элемент после сортировки (с максимальным временем)

        $minReportCarReverse = $reportsCarReverse->sortBy(function (Report $report) {
            return $this->convertDiffTime($report);
        })->first();

        $maxReportCarReverse = $reportsCarReverse->sortByDesc(function (Report $report) {
            return $this->convertDiffTime($report);
        })->first();

        try {
            if ($minReportCar == null && $maxReportCar == null && $maxReportBus == null && $minReportBus == null &&
                $minReportCarReverse == null && $maxReportCarReverse == null && $maxReportBusReverse == null && $minReportBusReverse == null) {
                throw new Exception("Нет данных для статистики в канал $nameChannel");
            }
        } catch (Exception $exception) {
            Log::error($exception->getMessage());
            return ;
        }

        try {
            // Массив с названиями дней недели на русском языке
            $daysOfWeek = [
                2 => 'понедельник',
                3 => 'вторник',
                4 => 'среду',
                5 => 'четверг',
                6 => 'пятницу',
                7 => 'субботу',
                1 => 'воскресенье'
            ];

// Получаем название следующего дня недели на русском языке
            $nextDayName = $daysOfWeek[$nextDayOfWeek];
            $borderCrossing = BorderCrossingService::getBorderCrossingById($borderCrossingId);


            $text = "Если вы планируете путешествие в ближайшее время, представляем актуальную статистику за {$nextDayName} 📊:" . "\n";

            if ($minReportCar != null || $maxReportCar != null || $maxReportBus != null || $minReportBus != null) {
                $text .= "\nВремя прохождения границы по направлению " . TextFormaterUtils::countryToFlag($borderCrossing->getFromCity()->getCountry()->getName())
                    . " ➡️ " . TextFormaterUtils::countryToFlag($borderCrossing->getToCity()->getCountry()->getName()) . ":\n\n";
            }

            if ($minReportCar !== null && $minReportCar !== $maxReportCar) {
                $text .= "🚘: от {$this->convertDiffTimeToText($minReportCar, true)} до {$this->convertDiffTimeToText($maxReportCar, true)}. \n";
                $text .= "🕘Лучшее время прибытия на границу: {$this->getTimeInterval($minReportCar)}";
            } else if ($maxReportCar !== null) {
                $text .= "🚘Лучшее время прохождения: {$this->convertDiffTimeToText($maxReportCar, false)}\n";
                $text .= "🕘Лучшее время прибытия на границу: {$this->getTimeInterval($maxReportCar)}";
            }

            if ($borderCrossingId == 9 || $borderCrossingId == 5 || $borderCrossingId == 6 || $borderCrossingId == 7) {

                if ($minReportBus !== null && $minReportBus !== $maxReportBus) {
                    $text .= "\n\n" . "🚌: от {$this->convertDiffTimeToText($minReportBus,true)} до {$this->convertDiffTimeToText($maxReportBus, true)}. \n🕘Лучшее время прибытия на границу: {$this->getTimeInterval($minReportBus)}";
                } else if ($maxReportCar !== null) {
                    $text .= "🚌Лучшее время прохождения: {$this->convertDiffTimeToText($maxReportBus,false)}\n";
                    $text .= "🕘Лучшее время прибытия на границу: {$this->getTimeInterval($maxReportBus)}";
                }

            }

           if ($minReportCarReverse != null || $maxReportCarReverse != null || $maxReportBusReverse != null || $minReportBusReverse != null) {
               $text .= "\n\nВремя прохождения границы по направлению " . TextFormaterUtils::countryToFlag($borderCrossing->getToCity()->getCountry()->getName())
                   . " ➡️ " . TextFormaterUtils::countryToFlag($borderCrossing->getFromCity()->getCountry()->getName()) . ":\n\n";
           }

            if ($minReportCarReverse !== null && $minReportCarReverse !== $maxReportCarReverse) {
                $text .= "🚘: от {$this->convertDiffTimeToText($minReportCarReverse, true)} до {$this->convertDiffTimeToText($maxReportCarReverse, true)}. \n🕘Лучшее время прибытия на границу: {$this->getTimeInterval($minReportCarReverse)}";
            } else if ($maxReportCarReverse !== null) {
                $text .= "🚘Лучшее время прохождения: {$this->convertDiffTimeToText($maxReportCarReverse, false)}\n";
                $text .= "🕘Лучшее время прибытия на границу: {$this->getTimeInterval($maxReportCarReverse)}";
            }

            if ($borderCrossingId == 9 || $borderCrossingId == 5 || $borderCrossingId == 6 || $borderCrossingId == 7) {

                if ($minReportBusReverse !== null && $minReportBusReverse !== $maxReportBusReverse) {
                    $text .= "\n\n" . "🚌: от {$this->convertDiffTimeToText($minReportBusReverse, true)} до {$this->convertDiffTimeToText($maxReportBusReverse, true)}. \n🕘Лучшее время прибытия на границу: {$this->getTimeInterval($minReportBusReverse)}";
                } else if ($maxReportBusReverse !== null) {
                    $text .= "🚌Лучшее время прохождения: {$this->convertDiffTimeToText($minReportBusReverse, false)}\n";
                    $text .= "🕘Лучшее время прибытия на границу: {$this->getTimeInterval($maxReportBusReverse)}";
                }

            }

            $text .= "\n\n❗Важно учитывать возможные отклонения, вызванные праздничными днями, школьными каникулами и непредвиденными ситуациями на границе";

            $body2 = [
                'chat_id' => $nameChannel,
                'text' => $text,
                'reply_markup' => json_encode([
                    'inline_keyboard' => [
                        [
                            [
                                'text' => 'Открыть приложение',
                                'url' => 'https://t.me/bordercrossingsbot?profile'
                            ]
                        ]
                    ]
                ])
            ];

            $response2 = Http::post("https://api.telegram.org/bot7215428078:AAFY67PRE0nifeLeoISEwznfE2WEiXF6-xU/sendMessage", $body2);


            // Обработка ответа
            if ($response2->successful()) {
                Log::info('Сообщение успешно отправлено в Telegram.');
            } else {
                Log::error('Ошибка отправки сообщения: ' . $response2->body());
            }
        } catch (Exception $exception) {
            Log::error($exception->getMessage());
        }
    }

    function getTimeInterval(Report $report): string {
        // Получаем начальное время из поля (предположим, что одно из этих полей существует)
        $startTime = null;

        // Проверяем, какое поле присутствует в отчете
        if (!is_null($report->checkpoint_queue)) {
            $startTime = Carbon::parse($report->checkpoint_queue);
        } elseif (!is_null($report->time_enter_waiting_area)) {
            $startTime = Carbon::parse($report->time_enter_waiting_area);
        } else {
            $startTime = Carbon::parse($report->checkpoint_entry);
        }

        // Если начальное время не найдено, возвращаем пустую строку
        if (!$startTime) {
            return 'Невозможно определить время';
        }

        // Округляем время до начала ближайшего часа
        $roundedStartTime = $startTime->copy()->startOfHour();

        // Создаем строку временного промежутка (например, "03:00 - 04:00")
        $endTime = $roundedStartTime->copy()->addHour(); // Следующий час

        // Возвращаем строку с промежутком времени
        return $roundedStartTime->format('H:i') . ' - ' . $endTime->format('H:i');
    }
}
