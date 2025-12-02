<?php

namespace App\Jobs;

use App\Http\directions\Entities\TGPushReport;
use App\Telegram\TelegramService;
use App\VK\VKService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SendVKMessagesJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $chatIds;
    protected $countPush;
    protected $text;
    protected $campaignName;
    protected $uploadedFiles;

    public function __construct($chatIds, $countPush, $text, $campaignName, $uploadedFiles)
    {
        $this->chatIds = $chatIds;
        $this->countPush = $countPush;
        $this->text = $text;
        $this->campaignName = $campaignName;
        $this->uploadedFiles = $uploadedFiles;
    }

    public function handle()
    {
        ini_set('memory_limit', '256M');

        $failurePushes = [];
        $successPushes = [];
        $pushes = [];

        $attachmentsStr = !empty($this->uploadedFiles) ? implode(',', $this->uploadedFiles) : null;

        $sentCount = 0;
        foreach ($this->chatIds as $peerId) {
            if ($this->countPush > 0 && $sentCount >= $this->countPush) {
                break;
            }
            try {
                $response = VKService::sendMessage(
                    $peerId,
                    $this->text,
                    null,
                    $attachmentsStr
                );

                if (is_array($response) && isset($response['response'])) {
                    $successPushes[] = $peerId;
                    info("Successfully send vk message to: " . $peerId);

                } else {
                    $failurePushes[] = $peerId;
                    info("Failure send vk message to: " . $peerId);
                }
                $pushes[] = $peerId;
                $sentCount++;
                usleep(2000000);
            } catch (\Throwable $e) {
                $failurePushes[] = $peerId;
                Log::error("VK рассылка error: " . $e->getMessage());
            }
        }

        $tgPushes = new TGPushReport();
        $tgPushes->message = $this->text;
        $tgPushes->campaign_name = $this->campaignName;
        $tgPushes->success_push = json_encode($successPushes);
        $tgPushes->failure_push = json_encode($failurePushes);
        $tgPushes->save();

        $pdfData = [
            'date' => now()->timezone('Europe/Kaliningrad')->format('Y-m-d H:i:s'),
            'campaign_name' => $this->campaignName,
            'success_count' => count($successPushes) + count($failurePushes),
            'success_pushes' => $successPushes + $failurePushes,
        ];

        $pdf = Pdf::loadView('pdf.report', $pdfData);
        $pdfPath = storage_path('app/public/report.pdf');
        $pdf->save($pdfPath);

//        $response = Http::attach(
//            'document',
//            fopen($pdfPath, 'r'),
//            'report.pdf'
//        )->post("$apiUrl/sendDocument", [
//            'chat_id' => 747551551,
//            'caption' => 'Отчет по отправке сообщений',
//        ]);

        TelegramService::sendDocument(747551551, 'Отчет по отправке сообщений', $pdfPath, "report.pdf");

        if (file_exists($pdfPath)) {
            unlink($pdfPath);
        }

//        $body2 = [
//            'chat_id' => 747551551,
//            'text' =>  $tgPushes->campaign_name . "\nВыполнено\n" . "success_count = " . sizeof($successPushes) . "\n" . "failure_count = " . sizeof($failurePushes),
//        ];
//
//        $response2 = Http::post("$apiUrl/sendMessage", $body2);
        TelegramService::sendMessage(747551551, $tgPushes->campaign_name . "\nВыполнено\n" . "success_count = " . count($successPushes) . "\n" . "failure_count = " . count($failurePushes),  null, "");
    }
}
