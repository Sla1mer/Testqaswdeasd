<?php

namespace App\Http\directions\banUsers\Controllers;

use App\Http\Controllers\Controller;
use App\Http\directions\banUsers\Services\BanUsersService;
use App\Http\directions\Services\DirectionService;
use App\Http\directions\Entities\Direction;
use Illuminate\Http\Request;

// Импортируйте вашу модель

class BanUserController extends Controller
{
    private BanUsersService $banUsersService;

    /**
     * @param BanUsersService $banUsersService
     */
    public function __construct(BanUsersService $banUsersService)
    {
        $this->banUsersService = $banUsersService;
    }


    public function index(Request $request)
    {
        return response()->json($this->banUsersService->getLastBanUserByTgId($request));
    }

    public function destroy(Request $request)
    {
        return $this->banUsersService->removeBanRestriction($request);
    }

    public function getBanUsers(Request $request)
    {
        return $this->banUsersService->getAllBanUsers();
    }

}
