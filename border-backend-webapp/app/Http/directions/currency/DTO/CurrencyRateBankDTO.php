<?php

namespace App\Http\directions\currency\DTO;

class CurrencyRateBankDTO
{
    private CurrencyBankDTO $kanbo_PL;
    private CurrencyBankDTO $energotrans_RU;
    private CurrencyBankDTO $myfin_BY;
    private CurrencyBankDTO $girocredit_Georgia;

    /**
     * @param CurrencyBankDTO $kanbo_PL
     * @param CurrencyBankDTO $energotrans_RU
     * @param CurrencyBankDTO $myfin_BY
     * @param CurrencyBankDTO $girocredit_Georgia
     */
    public function __construct(CurrencyBankDTO $kanbo_PL, CurrencyBankDTO $energotrans_RU, CurrencyBankDTO $myfin_BY, CurrencyBankDTO $girocredit_Georgia)
    {
        $this->kanbo_PL = $kanbo_PL;
        $this->energotrans_RU = $energotrans_RU;
        $this->myfin_BY = $myfin_BY;
        $this->girocredit_Georgia = $girocredit_Georgia;
    }


    public function getKanboPL(): CurrencyBankDTO
    {
        return $this->kanbo_PL;
    }

    public function setKanboPL(CurrencyBankDTO $kanbo_PL): void
    {
        $this->kanbo_PL = $kanbo_PL;
    }

    public function getEnergotransRU(): CurrencyBankDTO
    {
        return $this->energotrans_RU;
    }

    public function setEnergotransRU(CurrencyBankDTO $energotrans_RU): void
    {
        $this->energotrans_RU = $energotrans_RU;
    }

    public function getMyfinBY(): CurrencyBankDTO
    {
        return $this->myfin_BY;
    }

    public function setMyfinBY(CurrencyBankDTO $myfin_BY): void
    {
        $this->myfin_BY = $myfin_BY;
    }

    public function getGirocreditGeorgia(): CurrencyBankDTO
    {
        return $this->girocredit_Georgia;
    }

    public function setGirocreditGeorgia(CurrencyBankDTO $girocredit_Georgia): void
    {
        $this->girocredit_Georgia = $girocredit_Georgia;
    }




    public function toArray(): array
    {
        return [
            'kanbo_PL' => $this->kanbo_PL ? $this->kanbo_PL->toArray() : null,
            'energotrans_RU' => $this->energotrans_RU ? $this->energotrans_RU->toArray() : null,
            'myfin_BY' => $this->myfin_BY ? $this->myfin_BY->toArray() : null,
            'girocredit_Georgia' => $this->girocredit_Georgia ? $this->girocredit_Georgia->toArray() : null,
        ];
    }


}
