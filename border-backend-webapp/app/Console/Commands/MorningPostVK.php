<?php

namespace App\Console\Commands;

use App\Http\directions\borderCrossings\reports\Services\ReportService;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class MorningPostVK extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:morning-post-v-k';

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

    private function buildLine($hasCar, $hasBus, $car, $bus, $titleFlag): string
    {
        $carFormated = $hasCar ? "🚘 {$car}" : null;
        $busFormated = $hasBus ? "🚌 {$bus}" : null;

        $parts = array_values(array_filter([$carFormated, $busFormated], fn($v) => !is_null($v) && $v !== ''));

        $rest = count($parts) > 1 ? implode(' | ', $parts) : implode('', $parts);

        return trim($titleFlag . ' ' . $rest);
    }

    function buildDirectionBlock(string $title, string $titleFlag, string $titleReverseFlag, ?string $car, ?string $bus, ?string $carReverse, ?string $busReverse): string {
        $lines = [];

        $hasCar = isset($car) && $car !== '' && $car !== 'Нет информации';
        $hasBus = isset($bus) && $bus !== '' && $bus !== 'Нет информации';
        $hasCarReverse = isset($carReverse) && $carReverse !== '' && $carReverse !== 'Нет информации';
        $hasBusReverse = isset($busReverse) && $busReverse !== '' && $busReverse !== 'Нет информации';

        if (!$hasCar && !$hasBus && $hasCarReverse && !$hasBusReverse) {
            return '';
        }

        $lines[] = "\n" . $title . "\n——————————————\n";

        $lines[] = $this->buildLine($hasCar, $hasBus, $car, $bus, $titleFlag);

        $lines[] = $this->buildLine($hasCarReverse, $hasBusReverse, $carReverse, $busReverse, $titleReverseFlag);


        return implode("\n", $lines);
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $sections = [
            [
                'crossings' => [
                    ['id' => 3,  'title' => 'Чернышевское - Kybartai',   'titleFlag' => '🇷🇺➡️🇱🇹', 'titleReverseFlag' => '🇱🇹➡️🇷🇺'],
                    ['id' => 8,  'title' => 'Багратионовск - Bezledy',   'titleFlag' => '🇷🇺➡️🇵🇱', 'titleReverseFlag' => '🇵🇱➡️🇷🇺'],
                    ['id' => 7,  'title' => 'Мамоново II - Grzechotki',  'titleFlag' => '🇷🇺➡️🇵🇱', 'titleReverseFlag' => '🇵🇱➡️🇷🇺'],
                ],
            ],
            [
                'crossings' => [
                    ['id' => 9,  'title' => 'Брест - Terespol',          'titleFlag' => '🇧🇾➡️🇵🇱', 'titleReverseFlag' => '🇵🇱➡️🇧🇾'],
                    ['id' => 5,  'title' => 'Каменный Лог - Medininkai', 'titleFlag' => '🇧🇾➡️🇱🇹', 'titleReverseFlag' => '🇱🇹➡️🇧🇾'],
//                    ['id' => 6,  'title' => 'Бенякони - Šalčininkai',    'titleFlag' => '🇧🇾➡️🇱🇹', 'titleReverseFlag' => '🇱🇹➡️🇧🇾'],
                ],
            ],
            [
                'crossings' => [
                    ['id' => 10, 'title' => 'Верхний Ларс - Дарьяли',    'titleFlag' => '🇷🇺➡️🇬🇪', 'titleReverseFlag' => '🇬🇪➡️🇷🇺'],
                ],
            ],
        ];

        $dt = Carbon::now();
        $formatted = "🛃 Прогноз прохождения пограничных переходов на текущий момент:\n";

        foreach ($sections as $section) {
            foreach ($section['crossings'] as $c) {
                $r = $this->reportService->getStatistics($c['id']);
                $formatted .= $this->buildDirectionBlock(
                        $c['title'],
                        $c['titleFlag'],
                        $c['titleReverseFlag'],
                        $r->getTimeCarNotFlipped(),
                        $r->getTimeBusNotFlipped(),
                        $r->getTimeCarFlipped(),
                        $r->getTimeBusFlipped()
                    ) . "\n";
            }
        }

        $formatted .= "\n\nДанные носят ознакомительный характер и могут меняться";

        $ownerId = '-231722237';
        $token   = config('app.vk_api_key');
        $apiVer  = '5.199';

        $response = Http::asForm()->post('https://api.vk.ru/method/wall.post', [
            'owner_id'   => $ownerId,
            'from_group' => 1,
            'message'    => $formatted,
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
}
