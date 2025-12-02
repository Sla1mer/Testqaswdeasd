<?php

namespace App\Http\directions\currency\Services;

use App\Http\directions\currency\Entities\Bank;

class BankService
{
    public function getAllBank()
    {
        return Bank::all();
    }
}
