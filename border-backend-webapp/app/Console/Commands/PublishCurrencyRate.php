<?php

namespace App\Console\Commands;

use App\Http\directions\currency\Services\CurrencyService;
use Illuminate\Console\Command;

class PublishCurrencyRate extends Command
{

    private CurrencyService $currencyService;



    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:publish-currency-rate';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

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
        $this->currencyService->publishCurrencyRate();
    }
}
