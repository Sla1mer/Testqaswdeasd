<?php

namespace App\Http\directions\Entities;


enum PlatformEnum:int
{
    case Telegram = 1;
    case VK       = 2;

    public static function fromInput(string $value): ?self
    {
        return match (strtolower($value)) {
            'telegram' => self::Telegram,
            'vk'       => self::VK,
            default    => null,
        };
    }
}
