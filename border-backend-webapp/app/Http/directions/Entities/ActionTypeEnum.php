<?php

namespace App\Http\directions\Entities;

enum ActionTypeEnum: int
{
    case GoToTelegramBagratBez = 1;
    case GoToTelegramBenShal = 2;
    case GoToTelegramBrestTerespol = 3;
    case GoToTelegramChernKyb = 4;
    case GoToTelegramKamLogMed = 5;
    case GoToTelegramLarsDariali = 6;
    case GoToTelegramMamGrze = 7;
    case GoToCameras10 = 8;
    case GoToCameras3 = 9;
    case GoToCameras4 = 10;
    case GoToCameras5 = 11;
    case GoToCameras6 = 12;
    case GoToCameras7 = 13;
    case GoToCameras8 = 14;
    case GoToCameras9 = 15;
    case GoToAboutProject = 16;
    case GoToShareApp = 17;
    case GoToEvents10 = 18;
    case GoToEvents3 = 19;
    case GoToEvents5 = 20;
    case GoToEvents6 = 21;
    case GoToEvents7 = 22;
    case GoToEvents8 = 23;
    case GoToEvents9 = 24;
    case GoToTelegraph1 = 25;
    case GoToTelegraph2 = 26;
    case GoToTelegraph3 = 27;
    case GoToTelegraph4 = 28;
    case GoToTelegraph5 = 29;
    case GoToTelegraph6 = 30;
    case GoToTelegraph7 = 31;
    case GoToTelegraph8 = 32;
    case GoToTelegraph9 = 33;
    case GoToTelegraph10 = 34;
    case GoToTelegraph11 = 35;
    case GoToTelegraph12 = 36;
    case GoToTelegraph13 = 37;
    case GoToTelegraph14 = 38;
    case GoToTelegraph15 = 39;
    case GoToTelegraph16 = 40;
    case GoToTelegraph17 = 41;
    case GoToDirections = 42;
    case GoToDirection1 = 43;
    case GoToDirection2 = 44;
    case GoToDirection3 = 45;
    case GoToBorderDirection10 = 46;
    case GoToBorderDirection3 = 47;
    case GoToBorderDirection4 = 48;
    case GoToBorderDirection5 = 49;
    case GoToBorderDirection6 = 50;
    case GoToBorderDirection7 = 51;
    case GoToBorderDirection8 = 52;
    case GoToBorderDirection9 = 53;
    case GoToCurrency = 54;
    case GoToAboutProject2 = 55;
    case GoToShareApp2 = 56;
    case GoToAllReports10 = 57;
    case GoToAllReports3 = 58;
    case GoToAllReports4 = 59;
    case GoToAllReports5 = 60;
    case GoToAllReports6 = 61;
    case GoToAllReports7 = 62;
    case GoToAllReports8 = 63;
    case GoToAllReports9 = 64;
    case GoToCreateReport10 = 65;
    case GoToCreateReport3 = 66;
    case GoToCreateReport4 = 67;
    case GoToCreateReport5 = 68;
    case GoToCreateReport6 = 69;
    case GoToCreateReport7 = 70;
    case GoToCreateReport8 = 71;
    case GoToCreateReport9 = 72;
    case ViewForecast10 = 73;
    case ViewForecast3 = 74;
    case ViewForecast4 = 75;
    case ViewForecast5 = 76;
    case ViewForecast6 = 77;
    case ViewForecast7 = 78;
    case ViewForecast8 = 79;
    case ViewForecast9 = 80;
    case ViewStats10 = 81;
    case ViewStats3 = 82;
    case ViewStats4 = 83;
    case ViewStats5 = 84;
    case ViewStats6 = 85;
    case ViewStats7 = 86;
    case ViewStats8 = 87;
    case ViewStats9 = 88;
    case CreateCarReport10Reverse = 89;
    case CreateCarReport10Forward = 90;
    case CreateCarReport3Reverse = 91;
    case CreateCarReport3Forward = 92;
    case CreateCarReport5Reverse = 93;
    case CreateCarReport6Reverse = 94;
    case CreateCarReport7Reverse = 95;
    case CreateCarReport7Forward = 96;
    case CreateCarReport8Reverse = 97;
    case CreateCarReport8Forward = 98;
    case CreateCarReport9Reverse = 99;
    case CreateReport10Reverse = 100;
    case CreateReport10Forward = 101;
    case CreateReport3Reverse = 102;
    case CreateReport3Forward = 103;
    case CreateReport4Reverse = 104;
    case CreateReport4Forward = 105;
    case CreateReport5Reverse = 106;
    case CreateReport5Forward = 107;
    case CreateReport6Reverse = 108;
    case CreateReport6Forward = 109;
    case CreateReport7Reverse = 110;
    case CreateReport7Forward = 111;
    case CreateReport8Reverse = 112;
    case CreateReport8Forward = 113;
    case CreateReport9Reverse = 114;
    case CreateReport9Forward = 115;
    case TEST = 116;
    case GetPredict = 117;

    public static function fromId(int $id): ?self
    {
        return self::tryFrom($id);
    }

    public static function fromLabel(string $label): ?self
    {
        foreach (self::cases() as $case) {
            if ($case->label() === $label) {
                return $case;
            }
        }
        return null;
    }

    public function label(): string
    {
        return match ($this->value) {
            1 => 'Перешел в телеграм канал BagratBez',
            2 => 'Перешел в телеграм канал BenShal',
            3 => 'Перешел в телеграм канал BrestTerespol',
            4 => 'Перешел в телеграм канал ChernKyb',
            5 => 'Перешел в телеграм канал KamLogMed',
            6 => 'Перешел в телеграм канал larsdariali',
            7 => 'Перешел в телеграм канал MamGrze',
            8 => 'Перешел на страницу "Камеры" погран-перехода 10',
            9 => 'Перешел на страницу "Камеры" погран-перехода 3',
            10 => 'Перешел на страницу "Камеры" погран-перехода 4',
            11 => 'Перешел на страницу "Камеры" погран-перехода 5',
            12 => 'Перешел на страницу "Камеры" погран-перехода 6',
            13 => 'Перешел на страницу "Камеры" погран-перехода 7',
            14 => 'Перешел на страницу "Камеры" погран-перехода 8',
            15 => 'Перешел на страницу "Камеры" погран-перехода 9',
            16 => 'Перешел на страницу "О проекте"',
            17 => 'Перешел на страницу "Поделиться приложением"',
            18 => 'Перешел на страницу "События" погран-перехода 10',
            19 => 'Перешел на страницу "События" погран-перехода 3',
            20 => 'Перешел на страницу "События" погран-перехода 5',
            21 => 'Перешел на страницу "События" погран-перехода 6',
            22 => 'Перешел на страницу "События" погран-перехода 7',
            23 => 'Перешел на страницу "События" погран-перехода 8',
            24 => 'Перешел на страницу "События" погран-перехода 9',
            25 => 'Перешел на страницу telegraph https://telegra.ph/Bagrationovsk---Bezledy-08-14',
            26 => 'Перешел на страницу telegraph https://telegra.ph/Benyakoni---Šalčininkai-08-14',
            27 => 'Перешел на страницу telegraph https://telegra.ph/Brest---Terespol-08-14',
            28 => 'Перешел на страницу telegraph https://telegra.ph/CHastye-voprosy-litovskoe-napravlenie-08-28',
            29 => 'Перешел на страницу telegraph https://telegra.ph/CHastye-voprosy-polskoe-napravlenie-08-28',
            30 => 'Перешел на страницу telegraph https://telegra.ph/CHernyshevskoe---Kybartai-08-14',
            31 => 'Перешел на страницу telegraph https://telegra.ph/Dokumenty-neobhodimye-dlya-peresecheniya-granicy-02-24',
            32 => 'Перешел на страницу telegraph https://telegra.ph/Dokumenty-neobhodimye-dlya-peresecheniya-granicy-08-12',
            33 => 'Перешел на страницу telegraph https://telegra.ph/Dokumenty-neobhodimye-dlya-peresecheniya-granicy-08-12-2',
            34 => 'Перешел на страницу telegraph https://telegra.ph/Kamennyj-Log---Medininkai-08-14',
            35 => 'Перешел на страницу telegraph https://telegra.ph/Mamonovo-II---Grzechotki-08-14',
            36 => 'Перешел на страницу telegraph https://telegra.ph/MAPP-Verhnij-Lars---Daryali-საბაჟო-გამშვები-პუნქტი-ყაზბეგი-02-24',
            37 => 'Перешел на страницу telegraph https://telegra.ph/Normy-vvoza-i-vyvoza-na-gruzinskom-napravlenii-02-24',
            38 => 'Перешел на страницу telegraph https://telegra.ph/Normy-vvoza-i-vyvoza-na-litovskom-napravlenii-08-12',
            39 => 'Перешел на страницу telegraph https://telegra.ph/Normy-vvoza-i-vyvoza-na-polskom-napravlenii-08-12',
            40 => 'Перешел на страницу telegraph https://telegra.ph/Sovetsk---Panemunė-08-14',
            41 => 'Перешел на страницу telegraph https://telegra.ph/Uproshchyonnyj-Tranzitnyj-Dokument-08-13',
            42 => 'Перешел на страницу Направлений',
            43 => 'Перешел на страницу Направления 1',
            44 => 'Перешел на страницу Направления 2',
            45 => 'Перешел на страницу Направления 3',
            46 => 'Перешел на страницу погран направления 10',
            47 => 'Перешел на страницу погран направления 3',
            48 => 'Перешел на страницу погран направления 4',
            49 => 'Перешел на страницу погран направления 5',
            50 => 'Перешел на страницу погран направления 6',
            51 => 'Перешел на страницу погран направления 7',
            52 => 'Перешел на страницу погран направления 8',
            53 => 'Перешел на страницу погран направления 9',
            54 => 'Перешел на страницу с "Курсами Валют"',
            55 => 'Перешел на страницу с "О проекте"',
            56 => 'Перешел на страницу с "Поделиться приложением"',
            57 => 'Перешел на страницу со всеми отчетами погран-перехода 10',
            58 => 'Перешел на страницу со всеми отчетами погран-перехода 3',
            59 => 'Перешел на страницу со всеми отчетами погран-перехода 4',
            60 => 'Перешел на страницу со всеми отчетами погран-перехода 5',
            61 => 'Перешел на страницу со всеми отчетами погран-перехода 6',
            62 => 'Перешел на страницу со всеми отчетами погран-перехода 7',
            63 => 'Перешел на страницу со всеми отчетами погран-перехода 8',
            64 => 'Перешел на страницу со всеми отчетами погран-перехода 9',
            65 => 'Перешел на страницу создания отчета по напавлению 10',
            66 => 'Перешел на страницу создания отчета по напавлению 3',
            67 => 'Перешел на страницу создания отчета по напавлению 4',
            68 => 'Перешел на страницу создания отчета по напавлению 5',
            69 => 'Перешел на страницу создания отчета по напавлению 6',
            70 => 'Перешел на страницу создания отчета по напавлению 7',
            71 => 'Перешел на страницу создания отчета по напавлению 8',
            72 => 'Перешел на страницу создания отчета по напавлению 9',
            73 => 'Просмотрел прогноз по погран-переходу 10',
            74 => 'Просмотрел прогноз по погран-переходу 3',
            75 => 'Просмотрел прогноз по погран-переходу 4',
            76 => 'Просмотрел прогноз по погран-переходу 5',
            77 => 'Просмотрел прогноз по погран-переходу 6',
            78 => 'Просмотрел прогноз по погран-переходу 7',
            79 => 'Просмотрел прогноз по погран-переходу 8',
            80 => 'Просмотрел прогноз по погран-переходу 9',
            81 => 'Просмотрел статистику по погран-переходу 10',
            82 => 'Просмотрел статистику по погран-переходу 3',
            83 => 'Просмотрел статистику по погран-переходу 4',
            84 => 'Просмотрел статистику по погран-переходу 5',
            85 => 'Просмотрел статистику по погран-переходу 6',
            86 => 'Просмотрел статистику по погран-переходу 7',
            87 => 'Просмотрел статистику по погран-переходу 8',
            88 => 'Просмотрел статистику по погран-переходу 9',
            89 => 'Создал отчет о кол-ве машин на переходе 10 в обратном направлении',
            90 => 'Создал отчет о кол-ве машин на переходе 10 в прямом направлении',
            91 => 'Создал отчет о кол-ве машин на переходе 3 в обратном направлении',
            92 => 'Создал отчет о кол-ве машин на переходе 3 в прямом направлении',
            93 => 'Создал отчет о кол-ве машин на переходе 5 в обратном направлении',
            94 => 'Создал отчет о кол-ве машин на переходе 6 в обратном направлении',
            95 => 'Создал отчет о кол-ве машин на переходе 7 в обратном направлении',
            96 => 'Создал отчет о кол-ве машин на переходе 7 в прямом направлении',
            97 => 'Создал отчет о кол-ве машин на переходе 8 в обратном направлении',
            98 => 'Создал отчет о кол-ве машин на переходе 8 в прямом направлении',
            99 => 'Создал отчет о кол-ве машин на переходе 9 в обратном направлении',
            100 => 'Создал отчет по погран-переходу 10 в обратном направлении',
            101 => 'Создал отчет по погран-переходу 10 в прямом направлении',
            102 => 'Создал отчет по погран-переходу 3 в обратном направлении',
            103 => 'Создал отчет по погран-переходу 3 в прямом направлении',
            104 => 'Создал отчет по погран-переходу 4 в обратном направлении',
            105 => 'Создал отчет по погран-переходу 4 в прямом направлении',
            106 => 'Создал отчет по погран-переходу 5 в обратном направлении',
            107 => 'Создал отчет по погран-переходу 5 в прямом направлении',
            108 => 'Создал отчет по погран-переходу 6 в обратном направлении',
            109 => 'Создал отчет по погран-переходу 6 в прямом направлении',
            110 => 'Создал отчет по погран-переходу 7 в обратном направлении',
            111 => 'Создал отчет по погран-переходу 7 в прямом направлении',
            112 => 'Создал отчет по погран-переходу 8 в обратном направлении',
            113 => 'Создал отчет по погран-переходу 8 в прямом направлении',
            114 => 'Создал отчет по погран-переходу 9 в обратном направлении',
            115 => 'Создал отчет по погран-переходу 9 в прямом направлении',
            116 => 'TEST',
            117 => 'Получил прогноз через AI',
        };
    }
}
