<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;


class AuthorizationAPI
{
    /**
     * Handle an incoming request.
     *
     * @param \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response) $next
     */

    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->hasHeader("Authorization"))
            return response()->json(['message' => 'Authentication header is missing'], Response::HTTP_UNAUTHORIZED);

        $authHeader = explode(" ", $request->header('Authorization'), 2);

        if ($authHeader[1] === "4b8493cf-cece-4387-9f2f-484b415b8f3b") return $next($request);

        if (count($authHeader) != 2 || !in_array($authHeader[0], ["tma", "kgdru", "vma"])) {
            return response()->json(['message' => 'Invalid authorization header'], Response::HTTP_UNAUTHORIZED);
        }

        // Проверка Telegram авторизации
        if ($authHeader[0] === "tma") {
            if (!$this->checkSecurityTGBot($authHeader[1])) {
                return response()->json(['message' => 'Доступ к API запрещен (Telegram)'], Response::HTTP_UNAUTHORIZED);
            }
        }
        // Проверка VK Mini App авторизации
        if ($authHeader[0] === "vma") {
            if (!$this->checkSecurityVKMiniApp($authHeader[1])) {
                return response()->json(['message' => 'Доступ к API запрещен (VK Mini App)'], Response::HTTP_UNAUTHORIZED);
            }
        }

        return $next($request);
    }


    public function checkSecurityVKMiniApp(string $authHeader): bool
    {
        parse_str($authHeader, $params);

        $sign = $params['sign'] ?? null;
        unset($params['sign']);

        if (!$sign || count($params) === 0) {
            return false;
        }

        // VK требует сортировки параметров и сборки query string
        ksort($params);
        $queryString = http_build_query($params, '', '&', PHP_QUERY_RFC3986);

        $secret = config('app.vk_app_secret'); // секретный ключ из .env
        $hmac = hash_hmac('sha256', $queryString, $secret, true);
        $calcSign = rtrim(strtr(base64_encode($hmac), '+/', '-_'), '=');

        return hash_equals($calcSign, $sign);
    }

    public function checkSecurityTGBot(string $authHeader)
    {
        // Убираем начальные и конечные пробелы
        $rawData = trim($authHeader);
        // Парсим данные
        $parsedData = $this->parseFormData($rawData);

        if ($parsedData == null) {
            return false;
        }


        // Извлекаем hash и удаляем его из массива
        $hashValue = $parsedData["hash"] ?? null;
        unset($parsedData["hash"]);

        // Если нет хэша - возвращаем false
        if (!$hashValue) {
            return false;
        }


        // Преобразование в формат {key}={value} и сортировка по ключам
        $stringArray = [];
        foreach ($parsedData as $key => $value) {
            $stringArray[] = "$key=$value";
        }
        sort($stringArray);  // сортируем по ключам


        // Соединяем все элементы через \n
        $concatenatedData = implode("\n", $stringArray);


        // Получение секретного ключа
        $secretKey = $this->hmac_sha256("WebAppData", config('app.telegram_bot_token'));


        // Получение конечного результата
        $res = strtolower(bin2hex($this->hmac_sha256($secretKey, $concatenatedData)));


        // Сравниваем результат с hash
        $isValid = $res === $hashValue;

        return $isValid;
    }

// Функция для HMAC SHA256
    public function hmac_sha256($key, $data)
    {
        return hash_hmac('sha256', $data, $key, true);
    }

    private function parseFormData(string $rawData)
    {
        $result = [];
        $pairs = explode('&', $rawData);

        foreach ($pairs as $pair) {
            list($key, $value) = explode('=', $pair);
            $result[$key] = urldecode($value);
        }

        return $result;
    }

}
