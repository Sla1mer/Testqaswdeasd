<?php

namespace App\Jobs;

use App\Http\directions\Entities\TGPushReport;
use App\Telegram\TelegramService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class SendMessagesJob implements ShouldQueue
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

        $botToken = '7215428078:AAFY67PRE0nifeLeoISEwznfE2WEiXF6-xU';
        $apiUrl = "https://api.telegram.org/bot$botToken";

        $failurePushes = [];
        $successPushes = [];
        $pushes = [];


        $limitedChatIds = $this->countPush > 0
            ? array_slice($this->chatIds, 0, $this->countPush)
            : $this->chatIds;

        foreach ($limitedChatIds as $chatId) {
            try {
                $result = TelegramService::sendToChat($chatId, $this->text, $this->uploadedFiles);
                if ($result) {
                    $successPushes[] = $chatId;
                    info("Successfully send telegram message to: " . $chatId);
                } else {
                    $failurePushes[] = $chatId;
                    info("Failure send telegram message to: " . $chatId);
                }
            } catch (\Exception $e) {
                $failurePushes[] = $chatId;
                info($e->getMessage());
            }
            usleep(2_000_000);
        }

        $this->deleteFilesInDirectory(public_path('files'));

//        foreach ($this->chatIds as $chatId) {
//            try {
//                if (($this->countPush > 0 && count($successPushes) + count($failurePushes) < $this->countPush) || ($this->countPush == 0)) {
//                    $hasMedia = false;
//                    $mediaGroup = [];
//                    $mediaHasCaption = false;
//
//                    if (!empty($this->uploadedFiles)) {
//                        foreach ($this->uploadedFiles as $fileName) {
//                            $fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
//
//                            if (in_array($fileExtension, ['jpg', 'jpeg', 'png', 'gif'])) {
//                                if (!$mediaHasCaption) {
//                                    $mediaGroup[] = [
//                                        'type' => 'photo',
//                                        'media' => 'https://granica.conversationlab.ru/files/' . $fileName,
//                                        'caption' => $this->text,
//                                        'parse_mode' => 'MarkdownV2',
//                                    ];
//                                    $mediaHasCaption = true;
//                                } else {
//                                    $mediaGroup[] = [
//                                        'type' => 'photo',
//                                        'media' => 'https://granica.conversationlab.ru/files/' . $fileName,
//                                    ];
//                                }
//                                $hasMedia = true;
//                            } elseif (in_array($fileExtension, ['mp4', 'avi', 'mov'])) {
//                                if (!$mediaHasCaption) {
//                                    $mediaGroup[] = [
//                                        'type' => 'video',
//                                        'media' => 'https://granica.conversationlab.ru/files/' . $fileName,
//                                        'caption' => $this->text,
//                                        'parse_mode' => 'MarkdownV2',
//                                    ];
//                                    $mediaHasCaption = true;
//                                } else {
//                                    $mediaGroup[] = [
//                                        'type' => 'video',
//                                        'media' => 'https://granica.conversationlab.ru/files/' . $fileName,
//                                    ];
//                                }
//                                $hasMedia = true;
//                            } else {
//                                $responseDocument = Http::attach(
//                                    'document',
//                                    fopen(public_path('files') . '/' . $fileName, 'r'),
//                                    $fileName
//                                )->post("$apiUrl/sendDocument", [
//                                    'chat_id' => $chatId,
//                                    'parse_mode' => 'MarkdownV2',
//                                    'caption' => $this->text,
//                                ]);
//
//                                if ($responseDocument->successful()) {
//                                    $successPushes[] = $chatId;
//                                    info("Send message to $chatId");
//                                } else {
//                                    $failurePushes[] = $chatId;
//                                }
//                                $hasMedia = true;
//                            }
//                        }
//                    }
//
//                    if ($hasMedia && count($mediaGroup) > 0) {
//                        $responseMedia = Http::post("$apiUrl/sendMediaGroup", [
//                            'chat_id' => $chatId,
//                            'parse_mode' => 'MarkdownV2',
//                            'media' => json_encode($mediaGroup),
//                            'reply_markup' => json_encode([
//                                'inline_keyboard' => [
//                                    [
//                                        [
//                                            'text' => 'Поделиться',
//                                            'switch_inline_query' => 'forwardText'
//                                        ]
//                                    ]
//                                ]
//                            ])
//                        ]);
//
//                        info("Send message to $chatId");
//                        if ($responseMedia->successful()) {
//                            $successPushes[] = $chatId;
//                            info("Success send message to $chatId");
//                        } else {
//                            $failurePushes[] = $chatId;
//
//                            info("failure send message to $chatId");
//
//                            // Получаем полную информацию об ошибке
//                            $errorDetails = [
//                                'status' => $responseMedia->status(),
//                                'error' => $responseMedia->body(),
//                                'headers' => $responseMedia->headers(),
//                                'json_error' => $responseMedia->json() // Если ответ в JSON
//                            ];
//
//                            info("Failed to send message to $chatId. Error details: " . json_encode($errorDetails));
//                        }
//                    }
//
//                    if (!$hasMedia) {
//                        $body = [
//                            'chat_id' => $chatId,
//                            'text' => $this->text,
//                            'parse_mode' => 'MarkdownV2',
//                            'reply_markup' => json_encode([
//                                'inline_keyboard' => [
//                                    [
//                                        [
//                                            'text' => 'Поделиться',
//                                            'switch_inline_query' => 'forwardText'
//                                        ]
//                                    ]
//                                ]
//                            ])
//                        ];
//
////                        LogUtils::elasticLog(null, "Send message to $chatId");
//                        info("Send message to $chatId");
//                        $response = Http::post("$apiUrl/sendMessage", $body);
//
//                        if ($response->successful()) {
//                            $successPushes[] = $chatId;
//                            info("Success send message to $chatId");
//                        } else {
//                            $failurePushes[] = $chatId;
//                            info("failure send message to $chatId");
//                            // Получаем полную информацию об ошибке
//                            $errorDetails = [
//                                'status' => $response->status(),
//                                'error' => $response->body(),
//                                'headers' => $response->headers(),
//                                'json_error' => $response->json() // Если ответ в JSON
//                            ];
//
//                            info("Failed to send message to $chatId. Error details: " . json_encode($errorDetails));
//                        }
//                    }
//
//                    $pushes[] = $chatId;
//
//                    usleep(2000000);
//                } else {
//                    break;
//                }
//            } catch (Exception $exception) {
//                $failurePushes[] = $chatId;
//                info($exception->getMessage());
//            }
//        }
//
//        $storagePath = public_path('files');
//        $this->deleteFilesInDirectory($storagePath);

        // Сохраняем отчет в базу данных
        $tgPushes = new TGPushReport();
        $tgPushes->message = $this->text;
        $tgPushes->campaign_name = $this->campaignName;
        $tgPushes->success_push = json_encode($successPushes);
        $tgPushes->failure_push = json_encode($failurePushes);
        $tgPushes->save();

        // Создание PDF-отчета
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
//            'chat_id' => 241666959,
//            'caption' => 'Отчет по отправке сообщений',
//        ]);

        TelegramService::sendDocument(747551551, 'Отчет по отправке сообщений', $pdfPath, "report.pdf");
        TelegramService::sendDocument(241666959, 'Отчет по отправке сообщений', $pdfPath, "report.pdf");

        if (file_exists($pdfPath)) {
            unlink($pdfPath);
        }
//        $body2 = [
//            'chat_id' => 747551551,
//            'text' =>  $tgPushes->campaign_name . "\nВыполнено\n" . "success_count = " . sizeof($successPushes) . "\n" . "failure_count = " . sizeof($failurePushes),
//        ];
//
//        $response2 = Http::post("$apiUrl/sendMessage", $body2);

        TelegramService::sendMessage(747551551, $tgPushes->campaign_name . "\nВыполнено\n" . "success_count = " . sizeof($successPushes) . "\n" . "failure_count = " . sizeof($failurePushes), null, "");
        TelegramService::sendMessage(241666959, $tgPushes->campaign_name . "\nВыполнено\n" . "success_count = " . sizeof($successPushes) . "\n" . "failure_count = " . sizeof($failurePushes), null, "");
    }

    /**
     * Удаляет все файлы в указанной директории
     */
    private function deleteFilesInDirectory($directory)
    {
        // Проверка, существует ли директория
        if (file_exists($directory)) {
            // Получаем список всех файлов в директории
            $files = glob($directory . '/*');

            // Удаляем каждый файл
            foreach ($files as $file) {
                // Если это файл, удаляем его
                if (is_file($file)) {
                    unlink($file);
                }
            }

            // Удаляем саму директорию
            rmdir($directory);
        }
    }
}
