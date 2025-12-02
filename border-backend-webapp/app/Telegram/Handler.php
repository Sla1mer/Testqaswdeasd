<?php

namespace App\Telegram;

use App\Http\directions\banUsers\Services\BanUsersService;
use DefStudio\Telegraph\Handlers\WebhookHandler;
use DefStudio\Telegraph\Keyboard\Button;
use DefStudio\Telegraph\Keyboard\Keyboard;
use DefStudio\Telegraph\Models\TelegraphBot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Stringable;

class Handler extends WebhookHandler
{
    private BanUsersService $banUsersService;

    /**
     * @param BanUsersService $banUsersService
     */
    public function __construct(BanUsersService $banUsersService)
    {
        $this->banUsersService = $banUsersService;
    }


    public function handle(Request $request, TelegraphBot $bot): void
    {
        $data = $request->all();

        // Проверяем, что запрос содержит callback_query
        if (isset($data['callback_query'])) {
            $callbackData = $data['callback_query']['data'];  // Получаем callback_data
            $callbackQueryId = $data['callback_query']['id'];  // Идентификатор callback запроса
            $chatId = $data['callback_query']['message']['chat']['id'];  // Получаем chat_id

            $parsedCallbackData = explode(" ", $callbackData);

            // Выполняем действие в зависимости от нажатой кнопки
            if ($parsedCallbackData[0] === "onetime") {
                // Выполняем действие для "На сутки"
                info('Выбрано: На сутки');

                // Здесь выполните логику для "На сутки" (например, обновление базы данных)
                $this->banUsersService->saveBanUser($parsedCallbackData[1], false, $parsedCallbackData[2], $parsedCallbackData[3], $parsedCallbackData[4]);

                // Отправляем ответ на callback запрос, чтобы Telegram знал, что запрос обработан
                Http::post("https://api.telegram.org/bot7215428078:AAFY67PRE0nifeLeoISEwznfE2WEiXF6-xU/answerCallbackQuery", [
                    'callback_query_id' => $callbackQueryId,  // Идентификатор callback запроса
                    'text' => 'Пользователь заблокирован на сутки',  // Здесь не указываем текст, чтобы не отправлять сообщение
                    'show_alert' => true,  // Не показывать всплывающее уведомление
                ]);
            }

            if ($parsedCallbackData[0] === "forever") {
                // Выполняем действие для "Навсегда"
                info('Выбрано: Навсегда');

                // Здесь выполните логику для "Навсегда" (например, обновление базы данных)
                $this->banUsersService->saveBanUser($parsedCallbackData[1], true, $parsedCallbackData[2], $parsedCallbackData[3], $parsedCallbackData[4]);

                // Отправляем ответ на callback запрос, чтобы Telegram знал, что запрос обработан
                Http::post("https://api.telegram.org/bot7215428078:AAFY67PRE0nifeLeoISEwznfE2WEiXF6-xU/answerCallbackQuery", [
                    'callback_query_id' => $callbackQueryId,  // Идентификатор callback запроса
                    'text' => 'Пользователь заблокирован навсегда',  // Здесь не указываем текст, чтобы не отправлять сообщение
                    'show_alert' => true,  // Не показывать всплывающее уведомление
                ]);
            }
        }
    }


    public function start(): void
    {
        $webAppUrl = env('WEB_APP_URL', 'default_url_if_not_set'); // 'default_url_if_not_set' используется как запасной вариант на случай, если переменная не установлена


        $this->chat->message($this->chat->chat_id) // Убедитесь, что вы используете правильный метод для установки чата
        ->message('Откройте приложение чтобы продолжить!')
            ->keyboard(Keyboard::make()->buttons([
                Button::make('ОТКРЫТЬ ПРИЛОЖЕНИЕ')->webApp($webAppUrl),
            ]))
            ->send();
    }

    protected function handleUnknownCommand(Stringable $text): void
    {
        $webAppUrl = env('WEB_APP_URL', 'default_url_if_not_set'); // 'default_url_if_not_set' используется как запасной вариант на случай, если переменная не установлена

        $this->chat->message($this->chat->chat_id) // Убедитесь, что вы используете правильный метод для установки чата
        ->message('Откройте приложение чтобы продолжить!')
            ->keyboard(Keyboard::make()->buttons([
                Button::make('ОТКРЫТЬ ПРИЛОЖЕНИЕ')->webApp($webAppUrl),
            ]))
            ->send();
    }

    public function onetime()
    {
        $webAppUrl = env('WEB_APP_URL', 'default_url_if_not_set'); // 'default_url_if_not_set' используется как запасной вариант на случай, если переменная не установлена

        $this->chat->message($this->chat->chat_id) // Убедитесь, что вы используете правильный метод для установки чата
        ->message('Откройте приложение чтобы продолжить!')
            ->keyboard(Keyboard::make()->buttons([
                Button::make('ОТКРЫТЬ ПРИЛОЖЕНИЕ')->webApp($webAppUrl),
            ]))
            ->send();
    }

    protected function handleChatMessage(Stringable $text): void
    {
        $webAppUrl = env('WEB_APP_URL', 'default_url_if_not_set'); // 'default_url_if_not_set' используется как запасной вариант на случай, если переменная не установлена


        $this->chat->message($this->chat->chat_id) // Убедитесь, что вы используете правильный метод для установки чата
        ->message('Откройте приложение чтобы продолжить!')
            ->keyboard(Keyboard::make()->buttons([
                Button::make('ОТКРЫТЬ ПРИЛОЖЕНИЕ')->webApp($webAppUrl),
            ]))
            ->send();
    }

    public function sendPhoto(Request $request)
    {
        // Валидация файла изображения
        $request->validate([
            'image' => 'required|image|max:2048', // Ограничение на размер файла - 2MB
        ]);

        Log::info("test", ["Test" => $request->all()]);

        // Получаем файл изображения
        $image = $request->file('image');

        // Определяем путь сохранения файла с именем 'statistic'
        $fileName = 'statistic.' . $image->getClientOriginalExtension();
        $path = $image->storeAs('public/images', $fileName);
        $fullPath = storage_path("app/public/images/{$fileName}");

        // Проверка, успешно ли сохранен файл
        if (file_exists($fullPath)) {
            Log::info("File successfully saved: {$fullPath}");
        } else {
            Log::error("File not saved: {$fullPath}");
        }

        // Получение параметров из заголовка
        $headerString = explode(" ", $request->header('Authorization'))[1];
        parse_str($headerString, $params);
        $userData = json_decode(urldecode($params['user']), true);
        $userId = intval($userData['id']);

        $url = "https://api.telegram.org/bot7215428078:AAFY67PRE0nifeLeoISEwznfE2WEiXF6-xU/sendPhoto";
        $data = json_encode([
            'photo' => 'https://granica.conversationlab.ru/storage/images/statistic.jpg',
            'chat_id' => $userId,
            'caption' => "Очереди на границах: @bordercrossingsbot"
        ]);

        $options = [
            'http' => [
                'header'  => "Content-type: application/json",
                'method'  => 'POST',
                'content' => $data,
            ],
        ];

        $context  = stream_context_create($options);
        $response = file_get_contents($url, false, $context);

        // Вывод ответа
        return response()->json(['message' => 'Фото отправлено', 'response' => json_decode($response)], 200);
    }



}
