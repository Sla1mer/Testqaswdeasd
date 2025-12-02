<?php

namespace App\Http\directions\banUsers\Entities;

use Illuminate\Database\Eloquent\Model;


class BanUser extends Model
{
    // Указываем, что таблица называется 'directions'
    protected $table = 'ban_users';

    // Указываем, какие атрибуты можно массово заполнять
    protected $fillable = [
        'user_platform_id',
        'blocked_until',
        'is_forever',
        'firstname',
        'action',
        'platform',
    ];

    // Если не используете timestamps, укажите это
    public $timestamps = false; // Устанавливаем в false, так как в миграции нет полей created_at и updated_at

}
