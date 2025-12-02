<?php

namespace App\Http\directions\currency\DTO;

class BankDTO
{
    private string $name;
    private string $logo;

    /**
     * @param string $name
     * @param string $logo
     */
    public function __construct(string $name, string $logo)
    {
        $this->name = $name;
        $this->logo = $logo;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function setName(string $name): void
    {
        $this->name = $name;
    }

    public function getLogo(): string
    {
        return $this->logo;
    }

    public function setLogo(string $logo): void
    {
        $this->logo = $logo;
    }

    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'logo' => $this->logo,
        ];
    }


}
