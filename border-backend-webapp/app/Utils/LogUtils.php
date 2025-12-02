<?php

namespace App\Utils;

use Illuminate\Http\Request;

class LogUtils
{
    public static function elasticLog(Request $request, string $message)
    {
        if (env('APP_ENV') === 'production' && !is_null($request)) {
            $headerString = explode(" ", $request->header('Authorization'));

            if ($headerString[0] == "kgdru") {
                $userId = "1";
                $userName = "2";
                $firstName = "3";
            } else {
                // Парсинг строки запроса
//                parse_str($headerString[1], $params);

                // Декодирование параметра user
//                $userData = json_decode(urldecode($params['user']), true);

                // Получение user id
                $userData = AuthorizationUtils::getUser($request->header('Authorization'));

                $firstName = $userData['first_name'] ?? '';
                $userName = $userData['username'] ?? "Empty";
                $userId = $userData['id'] ?? "";
            }

        } else {
            $userId = "1";
            $userName = "2";
            $firstName = "3";
        }

        $logger = app('log');
        $logger->info($message, [
            'tg_id' => $userId,
            'username' => $userName,
            'first_name' => $firstName
        ]);
    }
}
