<?php

namespace App\Console\Commands;

use App\Http\directions\currency\Services\CurrencyService;
use Illuminate\Console\Command;

class GetAllCurrency extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:get-all-currency';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    private CurrencyService $currencyService;

    /**
     * @param CurrencyService $currencyService
     */
    public function __construct(CurrencyService $currencyService)
    {
        parent::__construct();
        $this->currencyService = $currencyService;
    }


    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->currencyService->getCurrencyFromPolandBank();
        $this->currencyService->getCurrencyFromBelarusBank();
        $this->currencyService->getCurrencyFromGeorgiaBank();
//        $this->currencyService->getCurrencyFromRussiaBank();
    }
}
