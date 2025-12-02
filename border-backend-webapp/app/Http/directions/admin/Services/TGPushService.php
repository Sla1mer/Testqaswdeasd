<?php

namespace App\Http\directions\admin\Services;

use App\Http\directions\banUsers\Entities\BanUser;
use App\Http\directions\Entities\Direction;
use App\Http\directions\Entities\TGPushReport;
use App\Http\directions\Entities\UserAction;
use App\Utils\LogUtils;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TGPushService
{
    public function getAllPushReport()
    {
        $tgPushReports = DB::table('tg_push_reports')
            ->select('id', 'success_push', 'campaign_name')
            ->get();

        return $tgPushReports->toArray();
    }
}
