<?php

namespace App\Http\directions\Services;

use App\Http\directions\Entities\Direction;
use App\Utils\LogUtils;
use Illuminate\Http\Request;

class DirectionService
{
    public function getAllDirections(Request $request)
    {
        LogUtils::elasticLog($request, "Перешел на страницу Направлений");

        return Direction::all();
    }

    public function listWithcountriesNames()
    {
        $items = Direction::query()
            ->get(['id', 'name']);


        return $items->map(function ($bc) {
            return [
                'id' => $bc->id,
                'name' => $bc->name,
            ];
        });
    }
}
