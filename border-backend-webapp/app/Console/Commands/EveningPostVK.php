<?php

namespace App\Console\Commands;

use App\Http\directions\borderCrossings\reports\Services\ReportService;
use Illuminate\Console\Command;

class EveningPostVK extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:evening-post-v-k';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    private ReportService $reportService;

    /**
     * @param ReportService $reportService
     */
    public function __construct(ReportService $reportService)
    {
        parent::__construct();
        $this->reportService = $reportService;
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->reportService->statForDayOfTheWeekAll();
    }
}
