<?php

namespace App\Http\directions\Entities;

use Illuminate\Database\Eloquent\Model;

class PredictActions extends Model
{
    // Указываем, что таблица называется 'users'
    protected $table = 'predict_actions';

    // Указываем, какие атрибуты можно массово заполнять
    protected $fillable = [
        'user_id',
        'request',
        'response',
        'action_timestamp',
        'platform_id'
    ];

    public $timestamps = true;
}
