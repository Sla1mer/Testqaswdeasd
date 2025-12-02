<?php

namespace App\Http\directions\currency\DTO;

class CurrencySellBuyDTO
{
    private float $sell;
    private float $diffSell;
    private float $buy;
    private float $diffBuy;

    /**
     * @param float $sell
     * @param float $diffSell
     * @param float $buy
     * @param float $diffBuy
     */
    public function __construct(float $sell, float $diffSell, float $buy, float $diffBuy)
    {
        $this->sell = $sell;
        $this->diffSell = $diffSell;
        $this->buy = $buy;
        $this->diffBuy = $diffBuy;
    }

    public function getSell(): float
    {
        return $this->sell;
    }

    public function setSell(float $sell): void
    {
        $this->sell = $sell;
    }

    public function getDiffSell(): float
    {
        return $this->diffSell;
    }

    public function setDiffSell(float $diffSell): void
    {
        $this->diffSell = $diffSell;
    }

    public function getBuy(): float
    {
        return $this->buy;
    }

    public function setBuy(float $buy): void
    {
        $this->buy = $buy;
    }

    public function getDiffBuy(): float
    {
        return $this->diffBuy;
    }

    public function setDiffBuy(float $diffBuy): void
    {
        $this->diffBuy = $diffBuy;
    }

    public function toArray(): array
    {
        return [
            'sell' => $this->sell,
            'diffSell' => $this->diffSell,
            'buy' => $this->buy,
            'diffBuy' => $this->diffBuy,
        ];
    }


}
