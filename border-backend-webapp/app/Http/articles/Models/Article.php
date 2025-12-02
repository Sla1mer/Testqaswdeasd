<?php

namespace App\Http\articles\Models;

use App\Http\articles\TypesArcticle\Models\TypeArticle;
use App\Http\directions\borderCrossings\Entities\BorderCrossing;
use App\Http\directions\Entities\Direction;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    // Указываем, что таблица называется 'border_crossings'
    protected $table = 'articles';

    // Указываем, какие атрибуты можно массово заполнять
    protected $fillable = [
        'type_article_id',
        'content',
        'direction_id',
        'bordercrossing_id',
        'name',
    ];

    // Если не используете timestamps, укажите это
    public $timestamps = false; // Устанавливаем в false, так как в миграции нет полей created_at и updated_at

    public function type()
    {
        // таблица справочника типов: types_article (проверьте namespace модели)
        return $this->belongsTo(TypeArticle::class, 'type_article_id');
    }

    public function direction()
    {
        return $this->belongsTo(Direction::class, 'direction_id');
    }

    public function bordercrossing()
    {
        return $this->belongsTo(BorderCrossing::class, 'bordercrossing_id');
    }
}
