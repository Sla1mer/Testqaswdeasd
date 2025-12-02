<?php

namespace App\Http\directions\borderCrossings\Services;

use App\Http\directions\borderCrossings\Dto\CacheDTO;
use App\Http\directions\borderCrossings\Dto\CachePolandDTO;
use App\Http\directions\borderCrossings\Dto\CityDTO;
use App\Http\directions\borderCrossings\Dto\CountryDTO;
use App\Http\directions\borderCrossings\Dto\DirectionCrossingDTO;
use App\Http\directions\borderCrossings\Entities\BorderCrossing;
use App\Http\Entity\DataCache;
use App\Utils\LogUtils;
use DateTime;
use DateTimeZone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

include("simple_html_dom.php");

class BorderCrossingService
{
    private static function getCountryGenitive($country)
    {
        $genitive = [
            'Россия' => 'России',
            'Польша' => 'Польши',
            'Литва' => 'Литвы',
            'Беларусь' => 'Беларуси',
            'Грузия' => 'Грузии',
        ];

        return $genitive[$country] ?? $country;
    }

    private static function getCountryAccusative($country)
    {
        $accusative = [
            'Россия' => 'Россию',
            'Польша' => 'Польшу',
            'Литва' => 'Литву',
            'Беларусь' => 'Беларусь',
            'Грузия' => 'Грузию',
        ];

        return $accusative[$country] ?? $country;
    }

    public static function listWithCityNames()
    {
        // Получаем все с городами
        return BorderCrossing::with(['fromCity', 'toCity'])
            ->get()
            ->map(function ($crossing) {
                return [
                    'id' => $crossing->id,
                    'name' => "{$crossing->fromCity->name} — {$crossing->toCity->name}",
                    'country' => self::getCountryGenitive($crossing->fromCity->country->name) . " — " . self::getCountryAccusative($crossing->toCity->country->name),
                ];
            });
    }

    public static function getBorderCrossingById(int $id)
    {
        $direction = BorderCrossing::with('fromCity.country', 'toCity.country')
            ->where("id", $id)
            ->first();

        $fromCity = $direction->fromCity;
        $toCity = $direction->toCity;

        $fromCityDTO = $fromCity ? new CityDTO(
            $fromCity->name,
            $fromCity->country ? new CountryDTO(
                $fromCity->country->name,
                $fromCity->country->logo
            ) : null
        ) : null;

        $toCityDTO = $toCity ? new CityDTO(
            $toCity->name,
            $toCity->country ? new CountryDTO(
                $toCity->country->name,
                $toCity->country->logo
            ) : null
        ) : null;

        $directionDTO = new DirectionCrossingDTO(
            $direction->id,
            $direction->is_quque,
            $direction->header_image,
            $fromCityDTO,
            $toCityDTO,
            $direction->url_arcticle,
            $direction->is_bus,
            $direction->is_walking,
            $direction->is_car,
            null,
            null,
            $direction->is_closed,
            $direction->vk_chat
        );

        return $directionDTO;
    }


    public function getAllBorderCrossings(Request $request)
    {
        $directionId = (int) $request->query('directionId');

        if ($directionId == 0) {
            throw new \ArgumentCountError("Не передан directionId");
        }

        // Загружаем данные с отношениями
        $directions = BorderCrossing::with('fromCity.country', 'toCity.country')
            ->where("direction_id", $directionId)
            ->whereNotIn('id', [11, 12])
            ->get();

        LogUtils::elasticLog($request, "Перешел на страницу с Погран-переходами направления: ".$directionId);


        // Проверка наличия данных
        if ($directions->isEmpty()) {
            LogUtils::elasticLog($request, 'No directions found for directionId: ' . $directionId);
        }

        $result = $directions->map(function (BorderCrossing $direction) {
            $fromCity = $direction->fromCity;
            $toCity = $direction->toCity;

            $fromCityDTO = $fromCity ? new CityDTO(
                $fromCity->name,
                $fromCity->country ? new CountryDTO(
                    $fromCity->country->name,
                    $fromCity->country->logo
                ) : null
            ) : null;

            $toCityDTO = $toCity ? new CityDTO(
                $toCity->name,
                $toCity->country ? new CountryDTO(
                    $toCity->country->name,
                    $toCity->country->logo
                ) : null
            ) : null;

            $directionDTO = new DirectionCrossingDTO(
                $direction->id,
                $direction->is_quque,
                $direction->header_image,
                $fromCityDTO,
                $toCityDTO,
                $direction->url_arcticle,
                $direction->is_bus,
                $direction->is_walking,
                $direction->is_car,
                $direction->chat_id,
                $direction->chat_logo,
                $direction->is_closed,
                $direction->vk_chat
            );

            if ($directionDTO->getFromCity()->getCountry()->getName() == "Беларусь" || $directionDTO->getToCity()->getCountry()->getName() == "Беларусь") {

//                $response = $this->fetchDataFromExternalApi($directionDTO);

                if ($directionDTO->getFromCity()->getName() == "Каменный Лог" || $directionDTO->getToCity()->getName() == "Каменный Лог") {
                    $data = Cache::get("kameni_log");
                } elseif ($directionDTO->getFromCity()->getName() == "Брест" || $directionDTO->getToCity()->getName() == "Брест") {
                    $data = Cache::get("brest");
                } else {
                    $data = Cache::get("benyakoni");
                }

                $response = $data;
                if ($response !== null) $directionDTO->setCache($response->toArray());
            }

            if ($directionDTO->getFromCity()->getCountry()->getName() == "Польша" || $directionDTO->getToCity()->getCountry()->getName() == "Польша") {

                $response = null;

                if ($directionDTO->getFromCity()->getName() == "Terespol" || $directionDTO->getToCity()->getName() == "Terespol")
                {
                    $data = Cache::get("terespol");

                } elseif ($directionDTO->getFromCity()->getName() == "Bezledy" || $directionDTO->getToCity()->getName() == "Bezledy") {
                    $data = Cache::get("bezledy");

                }else {
                    $data = Cache::get("grzechotki");
                }

                $response = $data;

                if ($response !== null) $directionDTO->setCachePolandInfo($response->toArray());
            }


//            return $data; // Return as array
            return $directionDTO->toArray(); // Return as array
        });


        return $result;
    }

    function changeCloseStatus(Request $request)
    {
        $data = $request->json()->all();
        $borderсrossingId = (int) $data['borderсrossingId'];
        $status = (boolean) $data['status'];

        if ($borderсrossingId == 0) {
            throw new \ArgumentCountError("Не передан borderсrossingId");
        }

        // Находим запись в базе данных
        $borderCrossing = BorderCrossing::with('fromCity.country', 'toCity.country')
            ->where("id", $borderсrossingId)
            ->first(); // Используем first(), так как ожидаем одну запись

        if (!$borderCrossing) {
            throw new \Exception("Запись с borderсrossingId = $borderсrossingId не найдена");
        }

        // Обновляем поле is_closed
        $borderCrossing->is_closed = $status;

        // Сохраняем изменения в базе данных
        $borderCrossing->save();

        // Логируем действие
        LogUtils::elasticLog($request, "Изменил статус закрытия " . $borderсrossingId);

        return ["message" => "Статус изменен"];
    }

    public function fetchAndSaveCacheData(string $checkpointId, int $bordercrossingId, string $cacheName)
    {
        $stat = Http::get("https://belarusborder.by/info/monitoring/statistics?token=test&checkpointId={$checkpointId}");
        $response = Http::get("https://belarusborder.by/info/monitoring-new?token=test&checkpointId={$checkpointId}");

        $data = $this->convertToCacheObjectBelarusInfo($response, $stat);

        Cache::put($cacheName, $data, now()->addHours(48));

        return DataCache::createCache([
            'bordercrossing_id' => $bordercrossingId,
            'countCar' => $data->getCountCar(),
            'carLastDay' => $data->getCarLastDay(),
            'timeFormatString' => $data->getTime()
        ]);
    }

    function fetchDataFromExternalApi()
    {
//        $stat = Http::get("https://belarusborder.by/info/monitoring/statistics?token=test&checkpointId=b60677d4-8a00-4f93-a781-e129e1692a03");
//        $response = Http::get("https://belarusborder.by/info/monitoring-new?token=test&checkpointId=b60677d4-8a00-4f93-a781-e129e1692a03");
//        $data = $this->convertToCacheObjectBelarusInfo($response, $stat);
//        Cache::put('kameni_log', $data, now()->addHours(48));
//
//        $stat = Http::get("https://belarusborder.by/info/monitoring/statistics?token=test&checkpointId=a9173a85-3fc0-424c-84f0-defa632481e4");
//        $response = Http::get("https://belarusborder.by/info/monitoring-new?token=test&checkpointId=a9173a85-3fc0-424c-84f0-defa632481e4");
//        $data = $this->convertToCacheObjectBelarusInfo($response, $stat);
//        Cache::put('brest', $data, now()->addHours(48));
//
//        $stat = Http::get("https://belarusborder.by/info/monitoring/statistics?token=test&checkpointId=53d94097-2b34-11ec-8467-ac1f6bf889c0");
//        $response = Http::get("https://belarusborder.by/info/monitoring-new?token=test&checkpointId=53d94097-2b34-11ec-8467-ac1f6bf889c0");
//        $data = $this->convertToCacheObjectBelarusInfo($response, $stat);
//        Cache::put('benyakoni', $data, now()->addHours(48));

        $this->fetchAndSaveCacheData('b60677d4-8a00-4f93-a781-e129e1692a03', 5, "kameni_log");
        $this->fetchAndSaveCacheData('a9173a85-3fc0-424c-84f0-defa632481e4', 9, "brest");
        $this->fetchAndSaveCacheData('53d94097-2b34-11ec-8467-ac1f6bf889c0', 6, "benyakoni");

    }

    function convertToCacheObjectBelarusInfo(\Illuminate\Http\Client\Response $response,
                                             \Illuminate\Http\Client\Response $stat) : ?CacheDTO
    {
        try {
            if (sizeof($response['carLiveQueue']) == 0) {
                $cacheDTO = new CacheDTO("0", 0, 0);
                return $cacheDTO;
            };

            // Получаем время регистрации
//            $regTime = $response['carLiveQueue'][0]['registration_date'];

            // Вычисляем разницу во времени
//            $timeDifference = $this->calculateTimeDifference($regTime);

            if (sizeof($response['carLiveQueue']) == 0) {
                return new CacheDTO("0", 0, 0);
            };

            $carLastDay = $stat["carLastDay"] ?? 0;
            if ($carLastDay == 0) {
                return new CacheDTO("0", 0, 0);
            }

            $time = (sizeof($response->json()['carLiveQueue']) / ($stat["carLastDay"] / 24)) * 60;

            $hours = intval($time / 60);
            $minutes = intval($time % 60);


            // Формируем части строки
            $parts = [];



            if ($hours > 0) {
                $parts[] = $this->declensionHours($hours);
            }

            if ($minutes > 0) {
                $parts[] = $this->declensionMinutes($minutes);
            }

            // Формируем итоговую строку
            if (count($parts) > 0) {
                $cacheDTO = new CacheDTO(
                    implode(' ', $parts),
                    sizeof($response->json()['carLiveQueue']),
                    $stat["carLastDay"]
                );
                return $cacheDTO;

            } else {
                $cacheDTO = new CacheDTO("0", 0, 0);
                return $cacheDTO;
            }
        } catch (\Exception $e) {
            $cacheDTO = new CacheDTO("0", 0, 0);
            return $cacheDTO;
        }
    }

    private function setPolandCache(CachePolandDTO $data, string $keyName, int $bordercrossingId)
    {
        Cache::put($keyName, $data, now()->addHours(48));
        DataCache::createCache([
            'bordercrossing_id' => $bordercrossingId,
            'timeBusFormatString' => $data->getTimeBusFormatString(),
            'timeAutoFormatString' => $data->getTimeAutoFormatString(),
            'timeUpdate' => $data->getTimeUpdate(),
        ]);
    }

    function fetchDataFromPolandApi()
    {

                // Установка User-Agent для имитации запроса от браузера
                $options = [
                    'http' => [
                        'header' => 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                    ]
                ];

                $context = stream_context_create($options);

                $response = file_get_html("https://granica.gov.pl/index_wait.php?p=b&c=t&v=ru&k=w", false, $context);

                // Получаем содержимое ответа
                $data = $this->convertToCacheObjectPolandTerespolInfo($response);

                $this->setPolandCache($data, "terespol", 9);




                // Установка User-Agent для имитации запроса от браузера

                $response2 = file_get_html("https://granica.gov.pl/index_wait.php?p=fr&c=t&v=ru&k=w", false, $context);

                // Получаем содержимое ответа
                $data2 = $this->convertToCacheObjectPolandBezledyInfo($response2);

                $this->setPolandCache($data2, "bezledy", 8);




                $response3 = file_get_html("https://granica.gov.pl/index_wait.php?p=fr&c=t&v=ru&k=w", false, $context);

                // Получаем содержимое ответа
                $data3 = $this->convertToCacheObjectPolandGrzechotkiInfo($response3);

                $this->setPolandCache($data3, "grzechotki", 7);

    }

    function convertToCacheObjectPolandGrzechotkiInfo(\simple_html_dom $response) : ?CachePolandDTO
    {
        try {
            Log::info("Информация с Польских границ имеется");
            Log::info("dadada", ["dasda" => $response->find("td")]);

//            // Выполняем запрос для автобусов
            $nodes_bus = explode("&", $response->find("td", 14)->text())[0];
//
//            // Выполняем запрос для легковых автомобилей
            $nodes_car = explode("&", $response->find("td", 20)->text())[0];
//
            $nodes_query_update_time = $response->find("td", 25)->text();

            $cacheDTO = new CachePolandDTO(
                $nodes_bus,
                $nodes_car,
                $nodes_query_update_time
            );
            return $cacheDTO;

        } catch (\Exception $e) {
            Log::info("Информации с Польских границ нет");

            $cacheDTO = new CachePolandDTO(
                "0",
                "0",
                "0"
            );
            return $cacheDTO;
        }
    }

    function convertToCacheObjectPolandBezledyInfo(\simple_html_dom $response) : ?CachePolandDTO
    {
        try {
            Log::info("Информация с Польских границ имеется");
            Log::info("dadada", ["dasda" => $response->find("td")]);

//            // Выполняем запрос для автобусов
            $nodes_bus = explode("&", $response->find("td", 15)->text())[0];
//
//            // Выполняем запрос для легковых автомобилей
            $nodes_car = explode("&", $response->find("td", 21)->text())[0];
//
            $nodes_query_update_time = $response->find("td", 26)->text();

            $cacheDTO = new CachePolandDTO(
                $nodes_bus,
                $nodes_car,
                $nodes_query_update_time
            );
            return $cacheDTO;

        } catch (\Exception $e) {
            Log::info("Информации с Польских границ нет");

            $cacheDTO = new CachePolandDTO(
                "0",
                "0",
                "0"
            );
            return $cacheDTO;
        }
    }

    function convertToCacheObjectPolandTerespolInfo(\simple_html_dom $response) : ?CachePolandDTO
    {
        try {
            Log::info("Информация с Польских границ имеется");

            // Выполняем запрос для автобусов
            $nodes_bus = explode("&", $response->find(".dane", 10)->text())[0];

            // Выполняем запрос для легковых автомобилей
            $nodes_car = explode("&", $response->find(".dane1", 7)->text())[0];

            $nodes_query_update_time = $response->find("td", 35)->text();

            $cacheDTO = new CachePolandDTO(
                $nodes_bus,
                $nodes_car,
                $nodes_query_update_time
            );
            return $cacheDTO;

        } catch (\Exception $e) {
            Log::info("Информации с Польских границ нет");

            $cacheDTO = new CachePolandDTO(
                "0",
                "0",
                "0"
            );
            return $cacheDTO;
        }
    }

    function calculateTimeDifference($registrationDate) {

        // Разделяем строку на дату и время
        list($timeStr, $dateStr) = explode(' ', $registrationDate);

        // Разделяем дату на день, месяц и год
        list($day, $month, $year) = explode('.', $dateStr);

        // Разделяем время на часы, минуты и секунды
        list($hours, $minutes, $seconds) = explode(':', $timeStr);

        // Создаем объект даты и времени в UTC
        $registrationDateUTC = new DateTime("$year-$month-$day $hours:$minutes:$seconds", new DateTimeZone('Europe/Minsk'));

        // Текущее время в UTC+3 (Минск, Беларусь)
        $belarusTime = new DateTime('now', new DateTimeZone('Europe/Minsk'));

        // Вычисляем разницу
        $interval = $belarusTime->diff($registrationDateUTC);

        // Получаем разницу в часах и минутах
        $totalHours = $interval->days * 24 + $interval->h; // Учитываем дни в часы
        $totalMinutes = $totalHours * 60 + $interval->i; // Конвертируем часы в минуты и добавляем минуты

        // Для удобства, если вам нужно вернуть только часы и минуты
        $hoursDiff = floor($totalMinutes / 60);
        $minutesDiff = $totalMinutes % 60;

        return [
            'hours' => $hoursDiff,
            'minutes' => $minutesDiff
        ];
    }

    /**
     * Функция для склонения слова "час" в зависимости от числа.
     *
     * @param int $count Число, для которого нужно склонить слово.
     * @return string Склоненное слово "час" в зависимости от числа.
     */
    public static function declensionHours(int $count, bool $withPreposition = false): string {
        $number = abs($count) % 100; // Берем абсолютное значение и последние две цифры
        $lastDigit = $number % 10; // Последняя цифра

        if ($withPreposition) {
            if ($number > 10 && $number < 20) {
                // Если число от 11 до 19 включительно
                return "$count часов";
            }

            switch ($lastDigit) {
                case 1:
                    return "$count часа";
                default:
                    return "$count часов";
            }
        }

        if ($number > 10 && $number < 20) {
            // Если число от 11 до 19 включительно
            return "$count часов";
        }

        switch ($lastDigit) {
            case 1:
                return "$count час";
            case 2:
            case 3:
            case 4:
                return "$count часа";
            default:
                return "$count часов";
        }
    }

    /**
     * Функция для склонения слова "минута" в зависимости от числа.
     *
     * @param int $count Число, для которого нужно склонить слово.
     * @return string Склоненное слово "минута" в зависимости от числа.
     */
    public static function declensionMinutes(int $count, bool $withPreposition = false): string {
        $number = abs($count) % 100; // Берем абсолютное значение и последние две цифры
        $lastDigit = $number % 10; // Последняя цифра

        if ($withPreposition) {
            switch ($lastDigit) {
                case 1:
                    return "$count минуты";
                default:
                    return "$count минут";
            }
        }

        if ($number > 10 && $number < 20) {
            // Если число от 11 до 19 включительно
            return "$count минут";
        }

        switch ($lastDigit) {
            case 1:
                return "$count минута";
            case 2:
            case 3:
            case 4:
                return "$count минуты";
            default:
                return "$count минут";
        }
    }


}
