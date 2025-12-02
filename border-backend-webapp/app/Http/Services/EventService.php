<?php

namespace App\Http\Services;

use App\Models\Event;
use Carbon\Carbon;
use DateInterval;
use DateTime;
use Illuminate\Http\Request;
use function Laravel\Prompts\error;

class EventService
{
    public function handleWebhook(Request $request)
    {
        $eventData = $request->only(['datetime', 'border_crossing_id', "text_final", "category", "transport"]);


        if (is_null($eventData["border_crossing_id"]) || is_null($eventData["text_final"])) {
            return "Объект не создан, border_crossing_id или text_final => null";
        }

        $datetime = new DateTime($eventData['datetime']);
        $datetime->sub(new DateInterval('PT2H'));
        $eventData['datetime'] = $datetime->format('Y-m-d H:i:s');

        $event = new Event();

        $event->fill($eventData);

        $event->save();

        return "Объект создан";
    }

    public function getEventByBorderCrossingId($border_crossing_id)
    {
        setlocale(LC_TIME, 'ru_RU.UTF-8');
        Carbon::setLocale('ru');

        return Event::
            where('border_crossing_id', $border_crossing_id)
            ->where('datetime', '>=', now()->subHours(8))
            ->orderBy('id', 'desc') // Сортировка по id в порядке убывания
            ->get()
            ->map(function ($event) {
                $event->formatted_datetime = Carbon::parse($event->datetime)->diffForHumans();
                return $event;
            });
    }

    public function getAllEvent()
    {
        setlocale(LC_TIME, 'ru_RU.UTF-8');
        Carbon::setLocale('ru');

        return Event::
        where('datetime', '>=', now()->subHours(8))
        ->orderBy('id', 'desc') // Сортировка по id в порядке убывания
        ->get()
            ->map(function ($event) {
                $event->formatted_datetime = Carbon::parse($event->datetime)->diffForHumans();
                return $event;
            });
    }

    public function deleteEventById($id)
    {
        try {
            // Поиск события по ID
            $event = Event::findOrFail($id);

            // Удаление события
            $event->delete();

            return "Событие с ID $id успешно удалено.";
        } catch (\Exception $e) {
            // Логирование ошибки
            error("Ошибка при удалении события с ID $id: " . $e->getMessage());

            return "Ошибка при удалении события с ID $id.";
        }
    }
}
