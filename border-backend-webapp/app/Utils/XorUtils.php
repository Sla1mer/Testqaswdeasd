<?php

namespace App\Utils;

class XorUtils
{
    /**
     * Кодирует строку с помощью XOR.
     *
     * @param string $input Исходная строка.
     * @param string $key Ключ для XOR.
     * @return string Закодированная строка.
     */
    public static function encode($input, $key)
    {
        $result = '';
        for ($i = 0; $i < strlen($input); $i++) {
            $result .= $input[$i] ^ $key[$i % strlen($key)];
        }
        return $result;
    }

    /**
     * Декодирует строку, закодированную с помощью XOR.
     *
     * @param string $input Закодированная строка.
     * @param string $key Ключ для XOR.
     * @return string Декодированная строка.
     */
    public static function decode($input, $key)
    {
        return self::encode($input, $key); // XOR обратим, поэтому decode = encode
    }
}
