<?php

namespace App\Http\directions\Entities;

use Illuminate\Database\Eloquent\Model;

class TGPushReport extends Model
{
// Указываем, что таблица называется 'users'
    protected $table = 'tg_push_reports';

    // Указываем, какие атрибуты можно массово заполнять
    protected $fillable = [
        'campaign_name',
        'message',
        'success_push',
        'failure_push',
    ];
}
