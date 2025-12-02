<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <title>Отчет по отправке сообщений</title>
    <style>
        @font-face {
            font-family: 'Times New Roman';
            font-style: normal;
            font-weight: normal;
            src: url('{{ storage_path('fonts/timesnewromanpsmt.ttf') }}') format('truetype');
        }

        body {
            font-family: 'DejaVu Sans', sans-serif; /* Используем шрифт */
        }
        h1 {
            color: #333;
            margin: 0 auto;
            text-align: center;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: center;
        }
        th {
            background-color: #f2f2f2;
        }
    </style>
</head>
<body>
<h1>Отчет по отправке сообщений компании {{ $campaign_name }}</h1>
<p><strong>Дата и время:</strong> {{ $date }}</p>
<p><strong>Кол-во отправленных:</strong> {{ $success_count }}</p>

<h2>ID пользователей:</h2>
<table>
    <tbody>
    @php
        // Определяем функцию для кодирования XOR
        if (!function_exists('xorEncode')) {
            function xorEncode($input, $key) {
                $input = (string)$input; // Преобразуем входные данные в строку
                $key = (string)$key; // Преобразуем ключ в строку
                $result = '';
                for ($i = 0; $i < strlen($input); $i++) {
                    $result .= $input[$i] ^ $key[$i % strlen($key)];
                }
                return $result;
            }
        }

        // Разбиваем массив ID на группы по 3 элемента
        $chunkedIds = array_chunk($success_pushes, 3);
        $key = 'convlab'; // Ключ для XOR
    @endphp
    @foreach ($chunkedIds as $row)
        <tr>
            @foreach ($row as $chatId)
                <td>{{ xorEncode((string)$chatId, $key) }}</td> <!-- Преобразуем $chatId в строку -->
            @endforeach
            @if (count($row) < 3)
                {{-- Добавляем пустые ячейки, если в последней строке меньше 3 элементов --}}
                @for ($i = count($row); $i < 3; $i++)
                    <td></td>
                @endfor
            @endif
        </tr>
    @endforeach
    </tbody>
</table>
</body>
</html>
