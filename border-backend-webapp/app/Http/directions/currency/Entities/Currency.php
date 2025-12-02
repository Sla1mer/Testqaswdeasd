<?php

namespace App\Http\directions\currency\Entities;

use Illuminate\Database\Eloquent\Model;


class Currency extends Model
{
    // Указываем, что таблица называется 'directions'
    protected $table = 'currency';

    // Указываем, какие атрибуты можно массово заполнять
    protected $fillable = [
        'name',
        'logo'
    ];

    // Если не используете timestamps, укажите это
    public $timestamps = false; // Устанавливаем в false, так как в миграции нет полей created_at и updated_at

}
