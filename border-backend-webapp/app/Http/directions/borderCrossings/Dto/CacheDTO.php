<?php

namespace App\Http\directions\borderCrossings\Dto;

class CacheDTO
{
    private string $timeFormatString;
    private int $countCar;
    private int $carLastDay;

    /**
     * @param string $timeFormatString
     * @param int $countCar
     * @param int $carLastDay
     */
    public function __construct(string $timeFormatString, int $countCar, int $carLastDay)
    {
        $this->timeFormatString = $timeFormatString;
        $this->countCar = $countCar;
        $this->carLastDay = $carLastDay;
    }


    public function getTime(): string
    {
        return $this->timeFormatString;
    }

    public function getCountCar(): int
    {
        return $this->countCar;
    }

    public function getCarLastDay(): int
    {
        return $this->carLastDay;
    }




    // Convert DTO to array for easy JSON serialization
    public function toArray(): array
    {
        return [
            'time' => $this->timeFormatString,
            'countCar' => $this->countCar,
            'carLastDay' => $this->carLastDay
        ];
    }

}
