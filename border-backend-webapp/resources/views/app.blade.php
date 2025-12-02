<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">

        <meta name="twitter:title" content="Очереди на границах от Conversation Lab">
        <meta property="og:title" content="Очереди на границах от Conversation Lab">
        <meta name="description" content="Смотрите очереди, онлайн-камеры, отчеты путешественников и прогнозы на погранпереходах: Мамоново-Гжехотки, Багратионовск-Безледы, Брест-Тересполь, Каменный Лог-Мядининкай, Бенякони-Шальчининкай, Советск-Панемуне, Чернышевское-Кибартай" />
        <meta name="twitter:description" content="Смотрите очереди, онлайн-камеры, отчеты путешественников и прогнозы на погранпереходах: Мамоново-Гжехотки, Багратионовск-Безледы, Брест-Тересполь, Каменный Лог-Мядининкай, Бенякони-Шальчининкай, Советск-Панемуне, Чернышевское-Кибартай" />
        <meta property="og:description" content="Смотрите очереди, онлайн-камеры, отчеты путешественников и прогнозы на погранпереходах: Мамоново-Гжехотки, Багратионовск-Безледы, Брест-Тересполь, Каменный Лог-Мядининкай, Бенякони-Шальчининкай, Советск-Панемуне, Чернышевское-Кибартай">
        <meta name="twitter:image" content="/images/ogmain.png">
        <meta property="og:image" content="/images/ogmain.png">
        <meta name="twitter:card" content="summary_large_image">

        <title inertia>{{ "Очереди на границах онлайн от Conversation Lab" }}</title>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <script src="https://telegram.org/js/telegram-web-app.js?56"></script>

{{--        <script src="https://richinfo.co/richpartners/telegram/js/tg-ob.js"></script>--}}

{{--        <script>--}}
{{--            window.TelegramAdsController = new TelegramAdsController();--}}
{{--            window.TelegramAdsController.initialize({--}}
{{--                pubId: "957015",--}}
{{--                appId: "1273",--}}
{{--            });--}}
{{--        </script>--}}


        <script src="https://static.sonartech.io/lib/1.0.0/sonar.js?appId=app_6e5957b0"></script>

        <script data-onclicka-banner="293211" async src="https://js.onclckmn.com/banner/oncbanner.m.js" data-onclicka-banner-ar="c"></script>

        <!--В <head> сайта один раз добавьте код загрузчика-->
        <script>window.yaContextCb = window.yaContextCb || []</script>
        <script src="https://yandex.ru/ads/system/context.js" async></script>


        <!-- Scripts -->
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
{{--        @routes--}}
{{--        @viteReactRefresh--}}
{{--        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])--}}
{{--        <link rel="stylesheet" href="{{ mix('css/app.css') }}">--}}
{{--        <script src="{{ mix('js/app.js') }}" defer></script>--}}
{{--        @inertiaHead--}}
    </head>
    <body class="font-sans antialiased">
        <div id="app"></div>

{{--        <div id="telegram-banner"></div>--}}

    </body>
</html>
