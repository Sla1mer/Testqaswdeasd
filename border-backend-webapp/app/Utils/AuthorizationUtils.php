<?php

namespace App\Utils;

use Illuminate\Support\Facades\Http;

class AuthorizationUtils
{
    /**
     * Получение платформы: "vma" — VK, "tma" — Telegram
     */
    public static function getPlatform($authorizationHeader)
    {
        return strtolower(explode(' ', $authorizationHeader)[0] ?? 'unknown');
    }

    /**
     * Получить массив query параметров из authorization header.
     * Вернёт например: ['user' => '...', ...] (и для VK, и для TG)
     */
    public static function getParams($authorizationHeader)
    {
        $parts = explode(' ', $authorizationHeader);
        $query = $parts[1] ?? '';
        $params = [];
        parse_str($query, $params);
        return $params;
    }

    /**
     * Получить user-данные (Telegram: user, VK: vk_user_id)
     * Возвращает ассоциативный массив (с минимумом id, first_name и т.п.)
     */
    public static function getUser($authorizationHeader)
    {
        $platform = self::getPlatform($authorizationHeader);
        $params = self::getParams($authorizationHeader);

        if ($platform === 'tma' && isset($params['user'])) {
            return json_decode(urldecode($params['user']), true);
        }

        if ($platform === 'vma' && isset($params['vk_user_id'])) {
            $vkUserId = $params['vk_user_id'];
            $accessToken = config('app.vk_api_key');

            $firstName = self::getUserNameById($vkUserId, $accessToken);

            return [
                'id' => $vkUserId,
                'first_name' => $firstName,
                'platform' => 'vk',
            ];
        }
        return null;
    }

    public static function getUserNameById($vkUserId, $accessToken)
    {
        $response = Http::get('https://api.vk.ru/method/users.get', [
            'user_ids' => $vkUserId,
            'access_token' => $accessToken,  // Ваш сервисный токен
            'v' => '5.199',  // Актуальная версия API на 2025
        ]);

        if ($response->successful() && isset($response['response'][0])) {
            $user = $response['response'][0];
            return $user['first_name'] ?? 'Неизвестно';
        }

        return 'Ошибка получения имени';
    }
}
