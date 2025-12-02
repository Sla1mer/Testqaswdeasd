<?php

namespace App\Console\Commands;

use App\Http\directions\borderCrossings\reports\Services\ReportService;
use Illuminate\Console\Command;

class StatForDayOfWeek extends Command
{

    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:stat-for-day-of-week';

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
        $this->reportService->statForDayOfTheWeek(7, "@MamGrze"); // Мамоново
        $this->reportService->statForDayOfTheWeek(7, "@kaliningradberlin");
        usleep(5000000);
        $this->reportService->statForDayOfTheWeek(8, "@BagratBez"); // Bagrat
        usleep(5000000);
        $this->reportService->statForDayOfTheWeek(9, "@BrestTerespol"); // Brest
        usleep(5000000);
        $this->reportService->statForDayOfTheWeek(5, "@KamLogMed"); // Kameni Log
//        usleep(5000000);
//        $this->reportService->statForDayOfTheWeek(6, "@BenShal"); // Benyakoni
        usleep(5000000);
        $this->reportService->statForDayOfTheWeek(10, "@larsdariali"); // larsdariali
    }
}
