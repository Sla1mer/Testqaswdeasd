<?php

namespace App\VK;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class VKService
{
    public static function sendMessage($peerId, $message, $keyboard = null, $attachments = null)
    {
        $body = [
            "access_token" => config('app.vk_api_key'),
            "random_id" => 0,
            "peer_id" => $peerId,
            "message" => $message,
            "v" => "5.199"
        ];

        if ($keyboard) {
            $body["keyboard"] = json_encode($keyboard, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
        if ($attachments) {
            $body["attachment"] = $attachments;
        }

        $response = Http::asForm()->post('https://api.vk.ru/method/messages.send', $body);

        if ($response->successful()) {
            Log::info('Сообщение успешно отправлено в VK.');
        } else {
            Log::error('Ошибка отправки VK: ' . $response->body());
        }

        return $response->json();
    }

    public static function uploadPhotoToVK($filePath)
    {
        $apiToken = config('app.vk_api_key');

        $getUploadUrlResponse = Http::get('https://api.vk.ru/method/photos.getMessagesUploadServer', [
            'access_token' => $apiToken,
            'v' => '5.199'
        ])->json();

        if (empty($getUploadUrlResponse['response']['upload_url'])) {
            throw new \Exception('Не удалось получить upload_url для VK');
        }
        $uploadUrl = $getUploadUrlResponse['response']['upload_url'];

        $fileResource = fopen($filePath, 'r');
        $uploadResult = Http::attach('photo', $fileResource, basename($filePath))
            ->post($uploadUrl)
            ->json();
        fclose($fileResource);

        if (empty($uploadResult['photo'])) {
            throw new \Exception('Ошибка при загрузке фото на VK');
        }

        $savePhotoRes = Http::asForm()->post('https://api.vk.ru/method/photos.saveMessagesPhoto', [
            'access_token' => $apiToken,
            'photo' => $uploadResult['photo'],
            'server' => $uploadResult['server'],
            'hash' => $uploadResult['hash'],
            'v' => '5.199'
        ])->json();

        if (!empty($savePhotoRes['response'][0])) {
            $photo = $savePhotoRes['response'][0];
            return "photo{$photo['owner_id']}_{$photo['id']}";
        }

        throw new \Exception('Ошибка сохранения фото в VK');
    }

    public static function uploadDocToVK($filePath)
    {
        $apiToken = config('app.vk_api_key');

        $getUploadUrlResponse = Http::get('https://api.vk.ru/method/docs.getMessagesUploadServer', [
            'access_token' => $apiToken,
            'type' => 'doc',
            'v' => '5.199'
        ])->json();

        if (empty($getUploadUrlResponse['response']['upload_url'])) {
            throw new \Exception('Не удалось получить upload_url для VK (doc)');
        }
        $uploadUrl = $getUploadUrlResponse['response']['upload_url'];

        $fileResource = fopen($filePath, 'r');
        $uploadResult = Http::attach('file', $fileResource, basename($filePath))
            ->post($uploadUrl)
            ->json();
        fclose($fileResource);

        if (empty($uploadResult['file'])) {
            throw new \Exception('Ошибка при загрузке документа на VK');
        }

        $saveDocRes = Http::asForm()->post('https://api.vk.ru/method/docs.save', [
            'access_token' => $apiToken,
            'file' => $uploadResult['file'],
            'v' => '5.199'
        ])->json();

        if (!empty($saveDocRes['response'][0])) {
            $doc = $saveDocRes['response'][0];
            return "doc{$doc['owner_id']}_{$doc['id']}";
        }

        throw new \Exception('Ошибка сохранения документа в VK');
    }

    public static function uploadVideoToVK($filePath, $name = 'video')
    {
        $apiToken = config('app.vk_api_key');

        $videoSaveResponse = Http::asForm()->post('https://api.vk.ru/method/video.save', [
            'access_token' => $apiToken,
            'name' => $name,
            'v' => '5.199',
        ])->json();

        if (empty($videoSaveResponse['response']['upload_url'])) {
            throw new \Exception('Не удалось получить upload_url для VK (video)');
        }
        $uploadUrl = $videoSaveResponse['response']['upload_url'];

        $fileResource = fopen($filePath, 'r');
        $uploadResult = Http::attach('video_file', $fileResource, basename($filePath))
            ->post($uploadUrl)
            ->json();
        fclose($fileResource);

        if (!empty($videoSaveResponse['response']['owner_id']) && !empty($videoSaveResponse['response']['video_id'])) {
            return "video{$videoSaveResponse['response']['owner_id']}_{$videoSaveResponse['response']['video_id']}";
        }

        throw new \Exception('Ошибка загрузки видео в VK');
    }

    public static function uploadAnyToVK($filePath)
    {
        $mime = mime_content_type($filePath);
        if (str_starts_with($mime, 'image/')) {
            return self::uploadPhotoToVK($filePath);
        } elseif (str_starts_with($mime, 'video/')) {
            return self::uploadVideoToVK($filePath);
        } elseif (str_starts_with($mime, 'application/') || str_starts_with($mime, 'text/')) {
            return self::uploadDocToVK($filePath);
        }
        throw new \Exception('Неизвестный тип файла для VK вложения');
    }
}
