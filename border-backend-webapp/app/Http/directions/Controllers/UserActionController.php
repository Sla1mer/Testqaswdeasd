<?php

namespace App\Http\directions\Controllers;

use App\Http\Controllers\Controller;
use App\Http\directions\Services\DirectionService;
use App\Http\directions\Entities\Direction;
use App\Http\directions\Services\UserActionService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class UserActionController extends Controller
{
    private UserActionService $userActionService;

    /**
     * @param UserActionService $userActionService
     */
    public function __construct(UserActionService $userActionService)
    {
        $this->userActionService = $userActionService;
    }

    public function store(Request $request)
    {

        try {
            $this->userActionService->saveAction($request);
            return response(status: 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

    }



    public function getUsersByAction(Request $request)
    {

        try {
            return $this->userActionService->getUsersByActionType($request);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

    }

    public function getCountUniqueUser()
    {

        try {
            return $this->userActionService->getCountUniqueUser();

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

    }

    public function getCountryDailySummary()
    {

        try {
            return $this->userActionService->getCountryDailySummary();

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

    }

    public function getReportsCreatedLastWeek()
    {

        try {
            return $this->userActionService->getReportsCreatedLastWeek();

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

    }

    public function getCountActionLastOfWeek()
    {

        try {
            return $this->userActionService->getCountActionLastOfWeek();

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

    }

    public function sendMessage(Request $request)
    {

        try {
            return $this->userActionService->sendMessage($request);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

    }
}
