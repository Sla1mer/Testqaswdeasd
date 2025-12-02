<?php

namespace App\Http\directions\currency\Services;

use App\Http\directions\currency\DTO\BankDTO;
use App\Http\directions\currency\DTO\CurrencyBankDTO;
use App\Http\directions\currency\DTO\CurrencyDTO;
use App\Http\directions\currency\DTO\CurrencyRateBankDTO;
use App\Http\directions\currency\DTO\CurrencySellBuyDTO;
use App\Http\directions\currency\Entities\CurrencyRate;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CurrencyService
{

    private BankService $bankService;

    protected $currencyConfigGeorgia = [
        ['bank_id' => 4, 'currency_id' => 1, 'index' => 2], // EUR
        ['bank_id' => 4, 'currency_id' => 2, 'index' => 1], // USD
        ['bank_id' => 4, 'currency_id' => 3, 'index' => 4], // RUB
    ];

    protected $currencyConfigPoland = [
        ['bank_id' => 1, 'currency_id' => 1, 'index' => 0], // EUR
        ['bank_id' => 1, 'currency_id' => 2, 'index' => 1], // USD
        ['bank_id' => 1, 'currency_id' => 3, 'index' => 2], // RUB
    ];

    protected $currencyConfigBelarus = [
        ['bank_id' => 3, 'currency_id' => 1, 'index' => 11], // EUR
        ['bank_id' => 3, 'currency_id' => 2, 'index' => 7], // USD
        ['bank_id' => 3, 'currency_id' => 3, 'index' => 15], // RUB
    ];

    protected $currencyConfigRussia = [
        ['bank_id' => 2, 'currency_id' => 1, 'index' => 1], // EUR
        ['bank_id' => 2, 'currency_id' => 2, 'index' => 0], // USD
        ['bank_id' => 2, 'currency_id' => 4, 'index' => 3], // PLN
    ];

    /**
     * @param BankService $bankService
     */
    public function __construct(BankService $bankService)
    {
        $this->bankService = $bankService;
    }

    // Функция для экранирования всех спецсимволов в MarkdownV2
    function escapeMarkdownV2($text) {
        $text = preg_replace('/([\\\`\*_{}\[\]()#+\-.!])/m', '\\\\$1', $text);
        return $text;
    }

    public function publishCurrencyRate()
    {
        $datetime = date("d\\.m\\.Y");
        $text = "💱 Валютный обзор на 13:30 $datetime\n\n";

        $differenceEur = 0;
        $resEur = $this->getDiffRate(2, 1);
        info("resEur", [$resEur]);

        if ($resEur && $resEur->current_rate && $resEur->rate_24_hours_ago) {
            $differenceEur = $resEur->current_rate - $resEur->rate_24_hours_ago;
        } else {
            Log::error("Ошибка вычисления данных для курса евро");
        }
        info($differenceEur);

        $text .= "💶 За прошедшие сутки курс европейской валюты в Калининграде ";

        $differenceEur = round($differenceEur, 2);

        if ($differenceEur == 0) {
            $text .= "не изменился";
        } elseif ($differenceEur < 0) {
            $differenceEur = abs($differenceEur);
            $text .= "⬇️ упал на *$differenceEur* ₽";
        } else {
            $differenceEur = abs($differenceEur);
            $text .= "⬆️ вырос на *$differenceEur* ₽";
        }


        $text .= "\nСейчас евро можно продать в Калининграде по *$resEur->current_rate* ₽, купить по *$resEur->current_rate_sell* ₽. \n\n";

        $differenceUsd = 0;
        $resUsd = $this->getDiffRate(2, 2);

        if ($resUsd && $resUsd->current_rate && $resUsd->rate_24_hours_ago) {
            $differenceUsd = $resUsd->current_rate - $resUsd->rate_24_hours_ago;
        } else {
            Log::error("Ошибка вычисления данных для курса евро");
        }

        $text .= "💵 За прошедшие сутки курс доллара США в Калининграде ";

        $differenceUsd = round($differenceUsd,2);

        if ($differenceUsd == 0) {
            $text .= "не изменился";
        } elseif ($differenceUsd < 0) {
            $differenceUsd = abs($differenceUsd);
            $text .= "⬇️ упал на *$differenceUsd* ₽";
        } else {
            $differenceUsd = abs($differenceUsd);
            $text .= "⬆️ вырос на *$differenceUsd* ₽";
        }

        $text .= "\nСейчас доллар можно продать в Калининграде по *$resUsd->current_rate* ₽, купить по *$resUsd->current_rate_sell* ₽.\n\n";

        $kabroBankEurData = $this->getDiffRate(1, 1);
        $kabroBankUsdData = $this->getDiffRate(1, 2);

        $Z1 = round(($kabroBankEurData->current_rate / $kabroBankUsdData->current_rate_sell) * $resUsd->current_rate, 2);

        $text .= "💸 Если вы обменяете евро на доллары в KA-BRO на КПП Мамоново-Гжехотки, а затем конвертируете доллары в рубли в Калининграде, итоговый курс евро с учетом всех операций составит: *$Z1* ₽.";

        $text .= "\n\n_Актуальные курсы валют можно найти в разделе «Курсы валют» в приложении_";

        // @MamGrze
        $body = [
            'chat_id' => "@MamGrze",
            'text' => $text,
            'parse_mode' => 'Markdown',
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

        $response = Http::post("https://api.telegram.org/bot7215428078:AAFY67PRE0nifeLeoISEwznfE2WEiXF6-xU/sendMessage", $body);

        // Обработка ответа
        if ($response->successful()) {
            Log::info('Сообщение успешно отправлено в Telegram.');
        } else {
            Log::error('Ошибка отправки сообщения: ' . $response->body());
        }
    }

    private function getDiffRate($bankId, $currencyId)
    {
        $currentDateString = Carbon::now()->toDateString();
        $datetime = new \DateTime("$currentDateString 13:30:00");
        $currentDate = Carbon::instance($datetime);
        $currentDateModified = $currentDate->copy()->subHours(24);
        info($currentDateModified);
        $currentDate2 = Carbon::instance($datetime);

        info($currentDate);

        $result = CurrencyRate::from('currency_rate as cr1')
            ->join('currency_rate as cr2', function ($join) use ($bankId, $currencyId, $currentDateModified) {
                $join->on('cr1.bank_id', '=', 'cr2.bank_id')
                    ->on('cr1.currency_id', '=', 'cr2.currency_id')
                    ->where('cr2.date_currency', '<', $currentDateModified); // 24 часа назад
            })
            ->where('cr1.bank_id', $bankId)
            ->where('cr1.currency_id', $currencyId)
            ->where('cr1.date_currency', '<', $currentDate2) // Текущий курс
            ->orderBy('cr1.date_currency', 'desc')
            ->select(
                'cr1.price_buy as current_rate',
                'cr1.price_sell as current_rate_sell',
                'cr2.price_buy as rate_24_hours_ago'
            )
            ->orderBy('cr2.date_currency', 'desc') // Сортировка по дате в cr2
            ->first();

        info($bankId." ".$currencyId." ".$currentDate, [$result]);

        return $result;
    }

    public function getCurrencyRates()
    {
        // Массив конфигурации валют и банков
        $currencyConfig = [
            ['bank_id' => 1, 'currency_id' => 1],
            ['bank_id' => 1, 'currency_id' => 2],
            ['bank_id' => 1, 'currency_id' => 3],
            ['bank_id' => 2, 'currency_id' => 1],
            ['bank_id' => 2, 'currency_id' => 2],
            ['bank_id' => 2, 'currency_id' => 4],
            ['bank_id' => 3, 'currency_id' => 1],
            ['bank_id' => 3, 'currency_id' => 2],
            ['bank_id' => 3, 'currency_id' => 3],
            ['bank_id' => 4, 'currency_id' => 1],
            ['bank_id' => 4, 'currency_id' => 2],
            ['bank_id' => 4, 'currency_id' => 3],
        ];

        // Получаем сегодняшнюю дату
        $today = now()->toDateString();  // Например: "2024-12-05"

        // Извлекаем последние курсы валют для каждого bank_id и currency_id
        $currencyRates = CurrencyRate::whereIn('bank_id', array_column($currencyConfig, 'bank_id'))
            ->whereIn('currency_id', array_column($currencyConfig, 'currency_id'))
            ->whereDate('date_currency', '<=', $today)  // Фильтруем по сегодняшней дате
            ->orderByDesc('date_currency')
            ->get()
            ->groupBy(function($item) {
                // Группируем по bank_id и currency_id
                return $item->bank_id . '_' . $item->currency_id;
            })
            ->map(function($group) {
                // Возвращаем только последнюю запись для каждой группы
                return $group->first();  // Поскольку мы фильтруем по сегодняшней дате, первая запись будет последней по дате
            })
            ->values();  // Переводим коллекцию в обычный массив

        info($currencyRates);  // Логируем полученные курсы

        return $currencyRates;
    }


    private function getPreviousCurrencyRates(int $bankId, int $currencyId, string $currentDate)
    {
        $res = CurrencyRate::where('bank_id', $bankId)
            ->where('currency_id', $currencyId)
            ->where('date_currency', '<', $currentDate)
            ->orderBy('date_currency', 'desc')
            ->first();

        info("dad", [$res]);

        // Получаем предыдущий курс (за день до текущего)
        return $res;
    }

    public function calculateRateDifference(array $currentRate, CurrencyRate $previousRate)
    {

        $sellDiff = round($currentRate["price_sell"] - $previousRate->price_sell, 2);
        $buyDiff = round($currentRate["price_buy"] - $previousRate->price_buy, 2);

        return [
            'sell_diff' => $sellDiff,
            'buy_diff' => $buyDiff,
        ];
    }


    public function transformCurrencyRatesToDTO($currencyRates)
    {
        // This will hold the CurrencyDTO for each bank
        $currencyDTOs = [
            1 => [], // kanbo_PL
            2 => [], // energotrans_RU
            3 => [], // myfin_BY
            4 => [], // girocredit_Georgia
        ];



        foreach ($currencyRates as $rate) {
            // Get the previous rate for calculating differences


            $previousRate = $this->getPreviousCurrencyRates($rate['bank_id'], $rate['currency_id'], $rate['date_currency']);


            // Calculate the differences if previous rate exists
            if ($previousRate) {
                $rateDiff = $this->calculateRateDifference($rate, $previousRate);
                $sellDiff = $rateDiff['sell_diff'];
                $buyDiff = $rateDiff['buy_diff'];
            } else {
                $sellDiff = $buyDiff = 0;
            }


            // Create CurrencySellBuyDTO for this particular currency (EUR, USD, RUB, PLN)
            $currencySellBuyDTO = new CurrencySellBuyDTO(
                round($rate['price_sell'], 2),
                $sellDiff,
                round($rate['price_buy'], 2),
                $buyDiff
            );


            // Add the CurrencySellBuyDTO to the corresponding currency in the CurrencyDTO
            if ($rate['currency_id'] == 1) { // EUR
                $currencyDTOs[$rate['bank_id']]['eur'] = $currencySellBuyDTO;
            } elseif ($rate['currency_id'] == 2) { // USD
                $currencyDTOs[$rate['bank_id']]['usd'] = $currencySellBuyDTO;
            } elseif ($rate['currency_id'] == 3) { // RUB
                $currencyDTOs[$rate['bank_id']]['rub'] = $currencySellBuyDTO;
            } elseif ($rate['currency_id'] == 4) { // PLN
                $currencyDTOs[$rate['bank_id']]['pln'] = $currencySellBuyDTO;
            }
        }

        // Now, create the final CurrencyDTO for each bank
        $kanboCur = new CurrencyDTO(
            $currencyDTOs[1]['eur'] ?? null,
            $currencyDTOs[1]['usd'] ?? null,
            $currencyDTOs[1]['rub'] ?? null,
            $currencyDTOs[1]['pln'] ?? null
        );

        $energotransCur = new CurrencyDTO(
            $currencyDTOs[2]['eur'] ?? null,
            $currencyDTOs[2]['usd'] ?? null,
            $currencyDTOs[2]['rub'] ?? null,
            $currencyDTOs[2]['pln'] ?? null
        );

        $myfinCur = new CurrencyDTO(
            $currencyDTOs[3]['eur'] ?? null,
            $currencyDTOs[3]['usd'] ?? null,
            $currencyDTOs[3]['rub'] ?? null,
            $currencyDTOs[3]['pln'] ?? null
        );

        $girocreditCur = new CurrencyDTO(
            $currencyDTOs[4]['eur'] ?? null,
            $currencyDTOs[4]['usd'] ?? null,
            $currencyDTOs[4]['rub'] ?? null,
            $currencyDTOs[4]['pln'] ?? null
        );

        $banks = $this->bankService->getAllBank();

        $res = new CurrencyRateBankDTO(
            new CurrencyBankDTO(
                $kanboCur,
                new BankDTO(
                    $banks[0]["name"],
                    $banks[0]["logo"]
                )
            ), new CurrencyBankDTO(
            $energotransCur,
            new BankDTO(
                $banks[1]["name"],
                $banks[1]["logo"]
            )
        ), new CurrencyBankDTO(
            $myfinCur,
            new BankDTO(
                $banks[2]["name"],
                $banks[2]["logo"]
            )
        ), new CurrencyBankDTO(
            $girocreditCur,
            new BankDTO(
                $banks[3]["name"],
                $banks[3]["logo"]
            )
        ));

        // Return the final CurrencyRateBankDTO
        return $res->toArray();
    }



    public function getCurrencyFromRussiaBank()
    {
        // Установка пользовательского агента для запросов
        $options = [
            'http' => [
                'header' => 'User-Agent: Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 Edg/131.0.0.0'
            ]
        ];

        // Создание контекста для HTTP-запроса
        $context = stream_context_create($options);

        try {
            // Получение HTML-страницы
//            $response = file_get_html("https://ru.myfin.by/bank/energotransbank/currency/kaliningrad", false, $context);

            $json = file_get_contents("https://vdspx.cnvlab.ru/etb/?json");

            $data = json_decode($json, true);

//            info($data[0]["code"]);

//            // Проверка наличия ответа
//            if (!$response) {
//                throw new \Exception('Ошибка при получении данных с сайта');
//            }

            Log::info("Получение курса валют с Российского банка");

            // Текущая дата для всех валют
            $currentDate = Carbon::now();

            // Итерация по конфигурации валют
            foreach ($this->currencyConfigRussia as $config) {
                // Получение курса покупки и продажи
//                $buyRate = round(floatval($response->find("td", $config['index'])->text()), 2);
//                $sellRate = round(floatval($response->find("td", $config['index'] + 1)->text()), 2);

                $buyRate = round(floatval($data[$config['index']]["purchase"]), 2);
                $sellRate = round(floatval($data[$config['index']]["sale"]), 2);

                // Сохранение валюты
                $this->saveCurrencyRate(
                    $config['bank_id'],
                    $config['currency_id'],
                    $currentDate,
                    $buyRate,
                    $sellRate
                );
            }

        } catch (\Exception $e) {
            Log::error("Ошибка во время получения курса с Российского банка: " . $e->getMessage());
        }
    }

    public function getCurrencyFromBelarusBank()
    {
        // Установка пользовательского агента для запросов
        $options = [
            'http' => [
                'header' => 'User-Agent: PostmanRuntime/7.43.0'
            ]
        ];

        // Создание контекста для HTTP-запроса
        $context = stream_context_create($options);

        try {
            // Получение HTML-страницы
            $response = file_get_html("https://admin.myfin.by/outer/informer/minsk/full", false, $context);

            // Проверка наличия ответа
            if (!$response) {
                throw new \Exception('Ошибка при получении данных с сайта');
            }

            Log::info("Получение курса валют с Беларуссокго банка");

            // Текущая дата для всех валют
            $currentDate = Carbon::now();

            // Итерация по конфигурации валют
            foreach ($this->currencyConfigBelarus as $config) {
                // Получение курса покупки и продажи
                $buyRate = round(floatval($response->find("td", $config['index'])->text()), 2);
                $sellRate = round(floatval($response->find("td", $config['index'] + 1)->text()), 2);


                // Сохранение валюты
                $this->saveCurrencyRate(
                    $config['bank_id'],
                    $config['currency_id'],
                    $currentDate,
                    $buyRate,
                    $sellRate
                );
            }

        } catch (\Exception $e) {
            Log::error("Ошибка во время получения курса с Беларусского банка: " . $e->getMessage());
        }
    }

    public function getCurrencyFromPolandBank()
    {
        // Установка пользовательского агента для запросов
        $options = [
            'http' => [
                'header' => 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            ]
        ];

        // Создание контекста для HTTP-запроса
        $context = stream_context_create($options);

        try {
            // Получение HTML-страницы
            $response = file_get_html("https://www.ka-bro.eu/oddzialy/kantor-grzechotki-przejscie-graniczne", false, $context);

            // Проверка наличия ответа
            if (!$response) {
                throw new \Exception('Ошибка при получении данных с сайта');
            }

            Log::info("Получение курса валют с Польского банка");

            // Текущая дата для всех валют
            $currentDate = Carbon::now();

            // Итерация по конфигурации валют
            foreach ($this->currencyConfigPoland as $config) {
                // Получение курса покупки и продажи
                $buyRate = floatval(str_replace(',', '.', $response->find(".crbuy", $config['index'])->text()));
                $sellRate = floatval(str_replace(',', '.', $response->find(".crsell", $config['index'])->text()));


                if ($config['currency_id'] == 3) {
                    $buyRateChang = round(1 / $sellRate, 2);
                    $sellRateChang = round(1 / $buyRate, 2);

                    // Сохранение валюты
                    $this->saveCurrencyRate(
                        $config['bank_id'],
                        $config['currency_id'],
                        $currentDate,
                        $buyRateChang,
                        $sellRateChang
                    );
                } else {
                    // Сохранение валюты
                    $this->saveCurrencyRate(
                        $config['bank_id'],
                        $config['currency_id'],
                        $currentDate,
                        $buyRate,
                        $sellRate
                    );
                }
            }

        } catch (\Exception $e) {
            Log::error("Ошибка во время получения курса с Польского банка: " . $e->getMessage());
        }
    }

    public function getCurrencyFromGeorgiaBank()
    {
        // Установка пользовательского агента для запросов
        $options = [
            'http' => [
                'header' => 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            ]
        ];

        // Создание контекста для HTTP-запроса
        $context = stream_context_create($options);

        try {
            // Получение HTML-страницы
            $response = file_get_html("https://girocredit.ge/currencies/?lang=ru", false, $context);

            // Проверка наличия ответа
            if (!$response) {
                throw new \Exception('Ошибка при получении данных с сайта');
            }

            Log::info("Получение курса валют с Грузинского банка");

            // Текущая дата для всех валют
            $currentDate = Carbon::now();

            // Итерация по конфигурации валют
            foreach ($this->currencyConfigGeorgia as $config) {
                // Получение курса покупки и продажи
                $buyRate = floatval(str_replace(',', '.', $response->find(".buy_price", $config['index'])->text()));
                $sellRate = floatval(str_replace(',', '.', $response->find(".sell_price", $config['index'])->text()));


                if ($config['currency_id'] == 3) {
                    $buyRateChang = round(100 / $sellRate, 2);
                    $sellRateChang = round(100 / $buyRate, 2);

                    // Сохранение валюты
                    $this->saveCurrencyRate(
                        $config['bank_id'],
                        $config['currency_id'],
                        $currentDate,
                        $buyRateChang,
                        $sellRateChang
                    );
                } else {
                    // Сохранение валюты
                    $this->saveCurrencyRate(
                        $config['bank_id'],
                        $config['currency_id'],
                        $currentDate,
                        $buyRate,
                        $sellRate
                    );
                }
            }

        } catch (\Exception $e) {
            Log::error("Ошибка во время получения курса с Польского банка: " . $e->getMessage());
        }
    }

    /**
     * Сохранение курса валюты
     *
     * @param int $bankId
     * @param int $currencyId
     * @param Carbon $date
     * @param string $buyRate
     * @param string $sellRate
     * @return void
     */
    protected function saveCurrencyRate($bankId, $currencyId, $date, $buyRate, $sellRate)
    {
        $currencyRate = new CurrencyRate();
        $currencyRate->bank_id = $bankId;
        $currencyRate->currency_id = $currencyId;
        $currencyRate->date_currency = $date;
        $currencyRate->price_buy = $buyRate;
        $currencyRate->price_sell = $sellRate;

        $currencyRate->save();
    }



}
