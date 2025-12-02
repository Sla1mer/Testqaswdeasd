<?php

namespace App\Telegram;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TelegramService
{
    protected static $token;
    protected static $apiUrl;

    protected static function boot()
    {
        if (!self::$token) {
            self::$token = config('app.telegram_bot_token');
            self::$apiUrl = "https://api.telegram.org/bot" . self::$token;
        }
    }

    public static function sendMessage($chatId, $message, $replyMarkup = null, $parseMode = 'MarkdownV2')
    {
        $body = [
            'chat_id'    => $chatId,
            'text'       => $message,
            'parse_mode' => $parseMode,
        ];

        if ($replyMarkup) {
            $body['reply_markup'] = json_encode($replyMarkup);
        }

        $response = Http::post(self::apiUrl() . '/sendMessage', $body);

        if ($response->successful()) {
            Log::info('Сообщение успешно отправлено в Telegram.');
        } else {
            Log::error('Ошибка отправки сообщения: ' . $response->body());
        }
        return $response;
    }

    public static function sendDocument($chatId, $message, $path, $filename)
    {
        self::boot();

        $response = Http::attach(
            'document',
            fopen($path, 'r'),
            $filename
        )->post(self::apiUrl() . "/sendDocument", [
            'chat_id' => $chatId,
            'caption' => $message,
        ]);

        if ($response->successful()) {
            Log::info('Сообщение успешно отправлено в Telegram.');
        } else {
            Log::error('Ошибка отправки сообщения: ' . $response->body());
        }
        return $response;
    }

    public static function sendToChat($chatId, $text="", $uploadedFiles=null): bool
    {
        if (!empty($uploadedFiles)) {
            $mediaGroup = [];
            $hasOnlyDocument = true;

            foreach ($uploadedFiles as $i => $fileName) {
                $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

                if (in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'mp4', 'avi', 'mov'])) {
                    $type = in_array($ext, ['jpg', 'jpeg', 'png', 'gif']) ? 'photo' : 'video';
                    $mediaGroup[] = [
                        'type' => $type,
                        'media' => "https://granica.conversationlab.ru/files/$fileName",
                        'caption' => $i == 0 ? $text : null,
                        'parse_mode' => $i == 0 ? 'MarkdownV2' : null,
                    ];
                    $hasOnlyDocument = false;
                }
            }

            if (!$hasOnlyDocument && count($mediaGroup)) {
                $res = Http::post(self::apiUrl() . "/sendMediaGroup", [
                    'chat_id' => $chatId,
                    'media' => json_encode($mediaGroup),
                    'reply_markup' => self::buildTelegramKeyboardShare($text)
                ]);
                return $res->successful();
            }

            foreach ($uploadedFiles as $fileName) {
                $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
                if (!in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'mp4', 'avi', 'mov'])) {
                    $res = Http::attach(
                        'document', fopen(public_path('files/'.$fileName), 'r'), $fileName
                    )->post(self::apiUrl() . "/sendDocument", [
                        'chat_id' => $chatId,
                        'caption' => $text,
                    ]);
                    return $res->successful();
                }
            }
        }

        $res = Http::post(self::apiUrl() . "/sendMessage", [
            'chat_id' => $chatId,
            'text' => $text,
            'parse_mode' => 'MarkdownV2',
            'reply_markup' => self::buildTelegramKeyboardShare($text)
        ]);
        return $res->successful();
    }

    public static function buildTelegramKeyboardShare($forwardText) {
        return [
            'inline_keyboard' => [
                [
                    [
                        'text' => 'Поделиться',
                        'switch_inline_query' => $forwardText
                    ]
                ]
            ]
        ];
    }

    public static function buildTelegramKeyboardBanReport(Request $request, string $firstName, string $platform) {
        return [
            'inline_keyboard' => [
                [
                    [
                        'text' => '🚫 На сутки',
                        'callback_data' => 'onetime ' . $request->get("user_id") . " " . $firstName . " " . $platform . " create_report"
                    ],
                    [
                        'text' => '🚫 Навсегда',
                        'callback_data' => 'forever ' . $request->get("user_id") . " " . $firstName . " " . $platform . " create_report"
                    ]
                ]
            ]
        ];
    }

    public static function buildTelegramKeyboardBanCarsQueue($id, string $firstName, string $platform) {
        return [
            'inline_keyboard' => [
                        [
                            [
                                'text' => '🚫 На сутки',
                                'callback_data' => 'onetime ' . strval($id) . " " . $firstName . " " . $platform . " create_queue" // Параметр, который будет передан при нажатии на кнопку
                            ],
                            [
                                'text' => '🚫 Навсегда',
                                'callback_data' => 'forever ' . strval($id) . " " . $firstName . " " . $platform . " create_queue" // Параметр для второй кнопки
                            ]
                        ]
            ]
        ];
    }

    protected static function apiUrl()
    {
        if (!self::$apiUrl) {
            self::boot();
        }
        return self::$apiUrl;
    }
}
