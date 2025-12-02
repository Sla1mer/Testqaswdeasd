<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;


class Event extends Model
{
    // Указываем, что таблица называется 'directions'
    protected $table = 'events';

    // Указываем, какие атрибуты можно массово заполнять
    protected $fillable = [
        'border_crossing_id',
        'datetime',
        'text_final',
        'category',
        'transport'
    ];

    // Если не используете timestamps, укажите это
    public $timestamps = false; // Устанавливаем в false, так как в миграции нет полей created_at и updated_at
}
