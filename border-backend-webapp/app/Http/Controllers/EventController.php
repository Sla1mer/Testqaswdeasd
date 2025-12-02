<?php

namespace App\Http\Controllers;

use App\Http\Services\EventService;
use Illuminate\Http\Request;

class EventController extends Controller
{
    private EventService  $eventService;

    /**
     * @param EventService $eventService
     */
    public function __construct(EventService $eventService)
    {
        $this->eventService = $eventService;
    }

    public function handleWebhook(Request $request)
    {
        return response()->json($this->eventService->handleWebhook($request));
    }

    public function getEventByBorderCrossingId($id)
    {
        return response()->json($this->eventService->getEventByBorderCrossingId($id));
    }

    public function getAllEvents()
    {
        $events = $this->eventService->getAllEvent();
        return response()->json($events);
    }

    public function deleteEvent($id)
    {
        $result = $this->eventService->deleteEventById($id);
        return response()->json(['message' => $result]);
    }
}
