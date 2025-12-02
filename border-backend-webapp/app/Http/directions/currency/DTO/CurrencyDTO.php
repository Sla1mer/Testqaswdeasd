<?php

namespace App\Http\directions\currency\DTO;

class CurrencyDTO
{
    private ?CurrencySellBuyDTO $eur;
    private ?CurrencySellBuyDTO $usd;
    private ?CurrencySellBuyDTO $rub;
    private ?CurrencySellBuyDTO $pln;

    /**
     * @param CurrencySellBuyDTO $eur
     * @param CurrencySellBuyDTO $usd
     * @param CurrencySellBuyDTO $rub
     * @param CurrencySellBuyDTO $pln
     */
    public function __construct(?CurrencySellBuyDTO $eur, ?CurrencySellBuyDTO $usd, ?CurrencySellBuyDTO $rub, ?CurrencySellBuyDTO $pln)
    {
        $this->eur = $eur;
        $this->usd = $usd;
        $this->rub = $rub;
        $this->pln = $pln;
    }


    public function getEur(): ?CurrencySellBuyDTO
    {
        return $this->eur;
    }

    public function setEur(?CurrencySellBuyDTO $eur): void
    {
        $this->eur = $eur;
    }

    public function getUsd(): ?CurrencySellBuyDTO
    {
        return $this->usd;
    }

    public function setUsd(?CurrencySellBuyDTO $usd): void
    {
        $this->usd = $usd;
    }

    public function getRub(): ?CurrencySellBuyDTO
    {
        return $this->rub;
    }

    public function setRub(?CurrencySellBuyDTO $rub): void
    {
        $this->rub = $rub;
    }

    public function getPln(): ?CurrencySellBuyDTO
    {
        return $this->pln;
    }

    public function setPln(?CurrencySellBuyDTO $pln): void
    {
        $this->pln = $pln;
    }

    public function toArray(): array
    {
        return [
            'eur' => $this->eur ? $this->eur->toArray() : null,
            'usd' => $this->usd ? $this->usd->toArray() : null,
            'rub' => $this->rub ? $this->rub->toArray() : null,
            'pln' => $this->pln ? $this->pln->toArray() : null,
        ];
    }



}
