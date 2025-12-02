<?php

namespace App\Http\directions\banUsers\Services;

use App\Http\directions\banUsers\Entities\BanUser;
use App\Utils\AuthorizationUtils;
use Carbon\Carbon;
use Illuminate\Http\Request;

class BanUsersService
{
    public function saveBanUser(string $user_platform_id, bool $isForever, string $firstname, string $platform, string $action)
    {
        $banUser = new BanUser();

        $banUser->user_platform_id = $user_platform_id;

        if (!$isForever) {
            $banUser->blocked_until = Carbon::now()->addHours(24);
        }

        $banUser->is_forever = $isForever;
        $banUser->firstname = $firstname;
        $banUser->action = $action;
        $banUser->platform = $platform;

        $banUser->save();
    }

    public function getAllBanUsers()
    {
        $actions = ['create_report', 'create_queue'];

        $result = [];

        $bannedUsers = BanUser::whereIn('action', $actions)
        ->where(function ($query) {
            $query->whereNull('blocked_until')
                ->orWhere('blocked_until', '>', Carbon::now())
                ->orWhere('is_forever', true);
        })
            ->orderBy('id', 'desc')
            ->get()
            ->groupBy('user_platform_id');

        foreach ($bannedUsers as $user_platform_id => $banRecords) {
            $userBanInfo = ['user_platform_id' => $user_platform_id];

            $firstBanRecord = $banRecords->first();
            if ($firstBanRecord) {
                $userBanInfo['firstname'] = $firstBanRecord->firstname;
            }

            foreach ($actions as $action) {
                $lastBanUser = $banRecords->firstWhere('action', $action);

                if (!$lastBanUser) {
                    $userBanInfo[$action] = false;
                } else {
                    if ($lastBanUser->is_forever) {
                        $userBanInfo[$action] = true;
                    } else {
                        $currentDate = Carbon::now();

                        if ($currentDate->lessThan($lastBanUser->blocked_until)) {
                            $userBanInfo[$action] = true;
                        } else {
                            $userBanInfo[$action] = false;
                        }
                    }
                }
            }

            $result[] = $userBanInfo;
        }

        return response()->json($result);
    }

    public function removeBanRestriction(Request $request)
    {
        $user_platform_id = $request->input('user_platform_id');
        $action = $request->input('action');

        if (!$user_platform_id || !$action) {
            throw new \ArgumentCountError("Не передан user_platform_id или action");
        }

        $banUser = BanUser::where('user_platform_id', $user_platform_id)
            ->where('action', $action)
            ->first();

        if (!$banUser) {
            // Если не нашли записи о блокировке
            return response()->json([
                'success' => false,
                'message' => 'Запись о блокировке не найдена'
            ]);
        }

        // Удаляем запись о блокировке
        $banUser->delete();

        return response()->json([
            'success' => true,
            'message' => 'Ограничение снято успешно'
        ]);
    }

    public function getLastBanUserByTgId(Request $request)
    {

        $user_platform_id = $request->query('user_platform_id');

        if (!$user_platform_id) {
            throw new \ArgumentCountError("Не передан user_platform_id");
        }

        $actions = ['create_report', 'create_queue'];

        $result = [];

        $authHeader = $request->header('Authorization');
        $platform = AuthorizationUtils::getPlatform($authHeader);

        foreach ($actions as $action) {
            $lastBanUser = BanUser::where('user_platform_id', $user_platform_id)
                ->where('action', $action)
                ->where('platform', $platform)
                ->orderBy('id', 'desc')
                ->first();

            if (!$lastBanUser) {
                $result[$action] = ['isBanned' => false];
            } else {
                if ($lastBanUser->is_forever) {
                    $result[$action] = ['isBanned' => true];
                } else {
                    $currentDate = Carbon::now();

                    if ($currentDate->lessThan($lastBanUser->blocked_until)) {
                        $result[$action] = ['isBanned' => true];
                    } else {
                        $result[$action] = ['isBanned' => false];
                    }
                }
            }
        }

        return $result;
    }
}
