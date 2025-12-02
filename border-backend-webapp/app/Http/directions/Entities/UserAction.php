<?php

namespace App\Http\directions\Entities;

use Illuminate\Database\Eloquent\Model;

class UserAction extends Model
{
    // Указываем, что таблица называется 'users'
    protected $table = 'users_actions';

    // Указываем, какие атрибуты можно массово заполнять
    protected $fillable = [
        'user_id',
        'action_type',
        'action_timestamp',
        'additional_data',
        'platform_id'
    ];

    // Если не используете timestamps, укажите это
    public $timestamps = false; // Устанавливаем в false, так как в миграции нет полей created_at и updated_at

    protected $casts = [
        'additional_data' => 'array',
    ];



    // Если вы используете другие имена полей для временных меток, укажите их
    // protected $timestamps = ['created_at', 'updated_at'];

    // Вы можете определить отношения здесь, если требуется
}
