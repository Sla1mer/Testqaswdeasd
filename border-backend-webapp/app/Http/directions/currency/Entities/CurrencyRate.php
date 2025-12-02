<?php

namespace App\Http\directions\currency\Entities;

use App\Http\directions\borderCrossings\Entities\City;
use App\Http\directions\Entities\Direction;
use Illuminate\Database\Eloquent\Model;


class CurrencyRate extends Model
{
    // Указываем, что таблица называется 'directions'
    protected $table = 'currency_rate';

    // Указываем, какие атрибуты можно массово заполнять
    protected $fillable = [
        'bank_id',
        'currency_id',
        'date_currency',
        'price_sell',
        'price_buy'
    ];

    // Если не используете timestamps, укажите это
    public $timestamps = false; // Устанавливаем в false, так как в миграции нет полей created_at и updated_at

    public function bank()
    {
        return $this->belongsTo(Bank::class, 'bank_id');
    }

    public function currency()
    {
        return $this->belongsTo(Currency::class, 'currency_id');
    }

}
