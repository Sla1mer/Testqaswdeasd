<?php

namespace App\Http\directions\currency\DTO;

class CurrencyBankDTO
{
    private CurrencyDTO $currency;
    private BankDTO $bank;

    /**
     * @param CurrencyDTO $currency
     * @param BankDTO $bank
     */
    public function __construct(CurrencyDTO $currency, BankDTO $bank)
    {
        $this->currency = $currency;
        $this->bank = $bank;
    }

    public function getCurrency(): CurrencyDTO
    {
        return $this->currency;
    }

    public function setCurrency(CurrencyDTO $currency): void
    {
        $this->currency = $currency;
    }

    public function getBank(): BankDTO
    {
        return $this->bank;
    }

    public function setBank(BankDTO $bank): void
    {
        $this->bank = $bank;
    }

    public function toArray(): array
    {
        return [
            'currency' => $this->currency ? $this->currency->toArray() : null,
            'bank' => $this->bank ? $this->bank->toArray() : null,
        ];
    }


}
