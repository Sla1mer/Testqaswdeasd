<?php

namespace App\Http\directions\currency\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Controllers\TelegramController;
use App\Http\directions\borderCrossings\reports\Entities\Report;
use App\Http\directions\borderCrossings\reports\Exceptions\TimeExpiredDeletedException;
use App\Http\directions\borderCrossings\reports\Services\ReportService;
use App\Http\directions\currency\Services\CurrencyService;
use App\Telegram\Handler;
use App\Utils\LogUtils;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Nette\Schema\ValidationException;


class CurrencyController extends Controller
{
    private CurrencyService $currencyService;

    /**
     * @param CurrencyService $currencyService
     */
    public function __construct(CurrencyService $currencyService)
    {
        $this->currencyService = $currencyService;
    }


    public function index()
    {
        try {
            $currencyRates = $this->currencyService->getCurrencyRates(); // Получаем текущие курсы
            $currencyRateDTO = $this->currencyService->transformCurrencyRatesToDTO($currencyRates->toArray());

            return response()->json($currencyRateDTO);
        } catch (\ArgumentCountError $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_BAD_REQUEST);
        }
    }
}
