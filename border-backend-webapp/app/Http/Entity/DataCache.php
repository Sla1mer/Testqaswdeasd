<?php

namespace App\Http\Entity;

use App\Http\directions\borderCrossings\Entities\BorderCrossing;
use Illuminate\Database\Eloquent\Model;


class DataCache extends Model
{
    protected $table = 'data_cache';

    protected $fillable = [
        'countCar',
        'carLastDay',
        'timeFormatString',
        'timeBusFormatString',
        'timeAutoFormatString',
        'timeUpdate',
        'bordercrossing_id',
    ];

    public $timestamps = true;

    public function bordercrossing()
    {
        return $this->belongsTo(BorderCrossing::class, 'bordercrossing_id');
    }

    protected $casts = [

    ];

    public static function createCache(array $data): DataCache
    {
        $cache = new self();

        $cache->bordercrossing_id = $data['bordercrossing_id'] ?? null;
        $cache->countCar = $data['countCar'] ?? null;
        $cache->carLastDay = $data['carLastDay'] ?? null;
        $cache->timeFormatString = $data['timeFormatString'] ?? null;
        $cache->timeBusFormatString = $data['timeBusFormatString'] ?? null;
        $cache->timeAutoFormatString = $data['timeAutoFormatString'] ?? null;
        $cache->timeUpdate = $data['timeUpdate'] ?? null;

        $cache->save();

        return $cache;
    }
}

