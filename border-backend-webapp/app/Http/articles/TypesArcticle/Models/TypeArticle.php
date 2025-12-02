<?php

namespace App\Http\articles\TypesArcticle\Models;

use Illuminate\Database\Eloquent\Model;

class TypeArticle extends Model
{
    // Указываем, что таблица называется 'border_crossings'
    protected $table = 'types_article';

    // Указываем, какие атрибуты можно массово заполнять
    protected $fillable = [
        'name',
    ];

    // Если не используете timestamps, укажите это
    public $timestamps = false; // Устанавливаем в false, так как в миграции нет полей created_at и updated_at

}
