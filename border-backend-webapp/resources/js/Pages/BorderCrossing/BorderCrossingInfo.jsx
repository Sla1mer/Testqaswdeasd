import "./styles.css";
import "./border-info-styles.css";

import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ReportService from "@/API/ReportService.js";
import { IoBus, IoCar } from "react-icons/io5";

import html2canvas from "html2canvas";
import BorderCrossingService from "@/API/BorderCrossingService.js";
import { LineChart } from "@mui/x-charts";
import { Switch } from "@mui/material";
import CarQueueService from "@/API/CarQueueService.js";

import UserActionService from "@/API/UserActionService.js";
import BanUsersService from "@/API/BanUsersService.js";
import LogService from "@/API/LogService.js";
import {
    Avatar,
    Button,
    Cell,
    Flex,
    Group,
    Input,
    List,
    ModalCard,
    ModalRoot,
    Panel,
    Placeholder,
    Radio,
    Snackbar,
    Spacing,
    Spinner,
    Tappable,
    Text,
} from "@vkontakte/vkui";
import { useUser } from "@/abstract/UserContext.jsx";
import {
    Icon28CameraOutline,
    Icon28Flash,
    Icon28InfoOutline,
} from "@vkontakte/icons";
import { ExternalActionButton } from "@/components/ExternalActionButton/ExternalActionButton.jsx";
import { PanelAbstract } from "@/shared/panel/panel.jsx";
import MainButton from "@/shared/main-button/MainButton.jsx";
import ArticlesService from "@/API/ArticlesService.js";

export default function BorderCrossingInfo() {
    const location = useLocation();
    const directionCrossing = location.state?.directionCrossing;
    const direction = location.state?.direction;

    const [reports, setReports] = useState([]);
    const [carQueue, setCarQueue] = useState([]);
    const [flagCreateReportButton, setFlagCreateReportButton] = useState(false);
    const { id } = useParams();
    const navigate = useNavigate();
    const [waitingArea, setWaitingArea] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const { userId, firstname, platform, loading } = useUser();

    const [isBannedActions, setIsBannedActions] = useState();

    useEffect(() => {
        BanUsersService.checkIsBanned(userId)
            .then((r) => {
                if (!(r instanceof Error)) {
                    setIsBannedActions(r);

                    // console.log(r)
                }
            })
            .catch((error) => {
                console.error(
                    "Ошибка при получении статуса блокировки:",
                    error,
                );
            });
    }, []);

    // useEffect(() => {
    //     const handleBackButtonClick = () => {
    //         navigate(`/borderCrossing/${direction.id}`, {
    //             state: { direction }
    //         });
    //         backButton.hide();
    //         mainButton.hide();
    //     };
    //     backButton.on("click", handleBackButtonClick);
    //     return () => backButton.off("click", handleBackButtonClick);
    // }, [backButton, navigate, direction, direction.id]);

    const openUrlInNewTab = (url) => {
        if (url) {
            window.open(url, "_blank", "noopener,noreferrer");
        }
    };

    // const mainButton = useMainButton();
    //
    // useEffect(() => {
    //     backButton.show()
    //
    //     if (isBannedActions) {
    //         if (isBannedActions["create_report"]["isBanned"]) {
    //             mainButton.setText("Добавить отчет").setBgColor("#808080").show().disable();
    //         } else {
    //             mainButton.setText("Добавить отчет").setBgColor("#007aff").show().enable();
    //         }
    //     } else {
    //
    //         mainButton.setText("Загрузка...").setBgColor("#808080").show().disable();
    //     }
    // }, [isBannedActions]);
    //
    const handleMainButtonClick = () => {
        navigate(`/borderCrossing/${id}/reports/create`, {
            state: {
                directionCrossing: directionCrossing,
                direction: direction,
            },
        });

        var data = {
            user_id: userId,
            platform: platform,
            action_type: `Перешел на страницу создания отчета по напавлению ${id}`,
        };

        UserActionService.saveAction(data);
    };

    // useEffect(() => {
    //
    //     mainButton.on("click", handleMainButtonClick);
    //
    //     return () => {
    //         mainButton.off("click", handleMainButtonClick);
    //     }
    // }, [mainButton]);

    const [countryLogos, setCountryLogos] = useState({
        fromCountryLogo: null,
        toCountryLogo: null,
    });

    const [article, setArticle] = useState(null);

    useEffect(() => {
        if (!id) return;
        const borderCrossingIdNumber = Number(id);
        ArticlesService.showByBorderCrossingId(borderCrossingIdNumber).then(
            (r) => {
                if (!(r instanceof Error)) {
                    setArticle(r[0]);
                }
            },
        );
    }, [id]);

    useEffect(() => {
        const directionIdNumber = Number(id);
        ReportService.getLast(directionIdNumber)
            .then((r) => {
                if (!(r instanceof Error)) {
                    setReports(r);

                    if (r.length > 0) {
                        // Извлечь логотипы из первого отчета
                        const firstReport = r[0];
                        const fromCountryLogo =
                            firstReport?.from_city?.country?.logo;
                        const toCountryLogo =
                            firstReport?.to_city?.country?.logo;
                        setCountryLogos({
                            fromCountryLogo,
                            toCountryLogo,
                        });
                    }
                }
            })
            .catch((error) => {
                console.error("Ошибка при получении отчётов:", error);
            });
    }, [id]);

    useEffect(() => {
        const directionIdNumber = Number(id);
        CarQueueService.getLastQueueByBorderCrossing(directionIdNumber)
            .then((r) => {
                if (!(r instanceof Error)) {
                    setCarQueue(r);
                }
            })
            .catch((error) => {
                console.error(
                    "Ошибка при получении данных о количестве машин до КПП:",
                    error,
                );
            });
    }, [id]);

    const handleShowStatistics = () => {
        const directionIdNumber = Number(id);
        ReportService.getStatistic(directionIdNumber)
            .then((r) => {
                if (!(r instanceof Error)) {
                    setStatisticData(r); // Обновить состояние с данными статистики

                    var data = {
                        user_id: userId,
                        platform: platform,
                        action_type: `Просмотрел прогноз по погран-переходу ${id}`,
                    };

                    UserActionService.saveAction(data);

                    setActiveModal("forecastModal");
                }
            })
            .catch((error) => {
                console.error("Ошибка при получении отчётов:", error);
            });
    };

    const formatDirectionTime = (key, value) => {
        switch (key) {
            case "timeCarNotFlipped":
                return (
                    <div>
                        <div
                            className={
                                "report-elem-logo-container stat-container"
                            }
                        >
                            <IoCar size={28} />
                            <Avatar
                                size={20}
                                className={"first-elem-logo"}
                                src={`/${directionCrossing.from_city.country.logo}`}
                            />
                            <Avatar
                                className={"to-logo-size"}
                                size={20}
                                src={`/to_logo.svg`}
                            />
                            <Avatar
                                size={20}
                                className={"stat-logo-last"}
                                src={`/${directionCrossing.to_city.country.logo}`}
                            />

                            {value}
                        </div>
                    </div>
                );
            case "timeCarFlipped":
                return (
                    <div>
                        <div
                            className={
                                "report-elem-logo-container stat-container"
                            }
                        >
                            <IoCar size={28} />
                            <Avatar
                                size={20}
                                className={"first-elem-logo"}
                                src={`/${directionCrossing.to_city.country.logo}`}
                            />
                            <Avatar
                                className={"to-logo-size"}
                                size={20}
                                src={`/to_logo.svg`}
                            />
                            <Avatar
                                size={20}
                                className={"stat-logo-last"}
                                src={`/${directionCrossing.from_city.country.logo}`}
                            />

                            {value}
                        </div>
                    </div>
                );
            case "timeBusNotFlipped":
                return (
                    <div>
                        <div
                            className={
                                "report-elem-logo-container stat-container"
                            }
                        >
                            <IoBus size={28} />
                            <Avatar
                                size={20}
                                className={"first-elem-logo"}
                                src={`/${directionCrossing.from_city.country.logo}`}
                            />
                            <Avatar
                                className={"to-logo-size"}
                                size={20}
                                src={`/to_logo.svg`}
                            />
                            <Avatar
                                size={20}
                                className={"stat-logo-last"}
                                src={`/${directionCrossing.to_city.country.logo}`}
                            />

                            {value}
                        </div>
                    </div>
                );
            case "timeBusFlipped":
                return (
                    <div>
                        <div
                            className={
                                "report-elem-logo-container stat-container"
                            }
                        >
                            <IoBus size={28} />
                            <Avatar
                                size={20}
                                className={"first-elem-logo"}
                                src={`/${directionCrossing.to_city.country.logo}`}
                            />
                            <Avatar
                                className={"to-logo-size"}
                                size={20}
                                src={`/to_logo.svg`}
                            />
                            <Avatar
                                size={20}
                                className={"stat-logo-last"}
                                src={`/${directionCrossing.from_city.country.logo}`}
                            />

                            {value}
                        </div>
                    </div>
                );
            default:
                return `${key}: ${value}`;
        }
    };

    const formatStatistics = (data) => {
        if (!data) return [];

        // Преобразовать данные в массив строк (или отформатировать как нужно)
        return Object.entries(data).map(([key, value], index) => (
            <React.Fragment key={index}>
                {/*<Text weight="1">{formatDirectionTime(key, value)}</Text>*/}

                {formatDirectionTime(key, value)}
                <br />
            </React.Fragment>
        ));
    };

    const [jsonData1, setJsonData1] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [countCar, setCountCar] = useState(0);

    // Получение данных с API для первой линии
    const fetchData1 = () => {
        const directionIdNumber = Number(id);
        ReportService.getStatisticGraph(directionIdNumber)
            .then((r) => {
                if (!(r instanceof Error)) {
                    console.log(r);
                    setJsonData1(r); // Обновить состояние с данными статистики

                    var data = {
                        user_id: userId,
                        platform: platform,
                        action_type: `Просмотрел статистику по погран-переходу ${id}`,
                    };

                    UserActionService.saveAction(data);

                    setActiveModal("statisticModal");
                }
            })
            .catch((error) => {
                console.error("Ошибка при получении отчётов:", error);
            });
    };

    useEffect(() => {
        const handleLoad = () => {
            if (window.Ya && window.yaContextCb) {
                window.yaContextCb.push(() => {
                    Ya.adfoxCode.create({
                        ownerId: 295558,
                        containerId: "adfox_174015319006385510",
                        params: {
                            pp: "h",
                            ps: "iwln",
                            p2: "jijs",
                        },
                    });
                });
            } else {
                console.error("Ya или yaContextCb не определены");
            }
        };

        // Проверяем, уже загружена ли страница
        if (document.readyState === "complete") {
            handleLoad();
        } else {
            // Ждем полной загрузки страницы
            window.addEventListener("load", handleLoad);
        }

        // Очистка при размонтировании компонента
        return () => {
            window.removeEventListener("load", handleLoad);
        };
    }, []);

    const setNumber = ({ target }) => {
        let { value, min, max } = target;
        value = Math.max(Number(min), Math.min(Number(max), Number(value)));

        if (value) setCountCar(value);
    };

    // Функция для извлечения часов из строки времени
    const extractHours = (timeString) => {
        const match = timeString.match(/(\d{1,2}):\d{2}/);
        return match ? parseInt(match[1], 10) : null;
    };

    const endDate = new Date(); // Текущая дата
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 7); // Начальная дата (7 дней назад)

    const getDatesInRange = (start, end) => {
        let dates = [];
        let currentDate = new Date(start);

        while (currentDate < end) {
            // Используем toLocaleDateString для русского формата даты
            dates.push(currentDate.toLocaleDateString("ru-RU")); // Формат DD.MM.YYYY
            currentDate.setDate(currentDate.getDate() + 1);
        }

        return dates;
    };

    const [isFlippedDirection, setFlippedDirection] = useState(false);

    const [isReverseRoute, setReverseRoute] = useState(
        directionCrossing?.from_city?.name === "Мамоново II" ||
            directionCrossing?.from_city?.name === "Багратионовск" ||
            directionCrossing?.from_city?.name === "Чернышевское"
            ? false
            : true,
    );

    const handleMainButtonClickSend = () => {
        const countCarData = {
            border_crossing_id: id,
            count: countCar, // Adjust according to your user data
            route_reverse: isReverseRoute,
        };

        CarQueueService.createQueue(countCarData).then((response) => {
            if (isReverseRoute) {
                carQueue["carCountReverse"] = `${countCar} (0:00) назад`;
            } else {
                carQueue["carCount"] = `${countCar} (0:00) назад`;
            }

            setIsModalOpen(null);

            var data = {
                user_id: userId,
                platform: platform,
                action_type: `Создал отчет о кол-ве машин на переходе ${id} в ${isReverseRoute ? "обратном" : "прямом"} направлении`,
            };

            UserActionService.saveAction(data);

            if (
                directionCrossing?.from_city?.name === "Мамоново II" ||
                directionCrossing?.from_city?.name === "Багратионовск" ||
                directionCrossing?.from_city?.name === "Чернышевское"
            )
                setReverseRoute(null);

            // popup.open({title: "Успешно", message: "Данные отправлены, обновите страницу", buttons: [{type: "default", text: "Ok"}]});
        });
    };

    const formatToRussianDate = (dateString) => {
        const [year, month, day] = dateString.split("-");
        return `${day}.${month}.${year}`; // Формат DD.MM.YYYY
    };

    const dailyForecast = (data) => {
        if (!data || data.length === 0) return [];

        // Преобразование данных для графика
        const xAxisData = getDatesInRange(startDate, endDate);
        console.log(jsonData1);

        // Преобразуем данные из jsonData1
        var waitTimeData1;
        var waitTimeData2;

        if (isFlippedDirection) {
            waitTimeData1 = xAxisData.map((date) => {
                const item = data.timeWeekToFlip.car.find(
                    (d) => formatToRussianDate(d.day) === date,
                );
                return item ? parseFloat(item.avg_time) : 0.1; // Используем значение avg_time или 0, если данных нет
            });

            waitTimeData2 = xAxisData.map((date) => {
                const item = data.timeWeekToFlip.bus.find(
                    (d) => formatToRussianDate(d.day) === date,
                );
                return item ? parseFloat(item.avg_time) : 0.1; // Используем значение avg_time или 0, если данных нет
            });
        } else {
            waitTimeData1 = xAxisData.map((date) => {
                const item = data.timeWeekTo.car.find(
                    (d) => formatToRussianDate(d.day) === date,
                );
                return item ? parseFloat(item.avg_time) : 0.1; // Используем значение avg_time или 0, если данных нет
            });

            waitTimeData2 = xAxisData.map((date) => {
                const item = data.timeWeekTo.bus.find(
                    (d) => formatToRussianDate(d.day) === date,
                );
                return item ? parseFloat(item.avg_time) : 0.1; // Используем значение avg_time или 0, если данных нет
            });
        }

        // Преобразование минут в часы (для waitTimeData1 и waitTimeData2)
        const transformToHours = (data) =>
            data.map((minutes) => Math.floor(minutes / 60));

        // Объединяем массивы, фильтруем уникальные значения после преобразования в часы
        const uniqueYAxisValues = Array.from(
            new Set(
                transformToHours(
                    [...waitTimeData1, ...waitTimeData2].filter(
                        (value) => value !== 0 || value !== 0.1,
                    ),
                ),
            ), // фильтруем уникальные значения
        ).sort((a, b) => a - b); // Сортировка по возрастанию

        console.log(uniqueYAxisValues);

        // Функция для форматирования значений
        const valueFormatterText = (value) => {
            return value !== 0.1
                ? declensionHours(Math.floor(value / 60)) +
                      " " +
                      declensionMinutes(Math.floor(value % 60))
                : "нет данных";
        };

        // Функция для форматирования значений на оси Y (в часах)
        const yAxisFormatter = (value) => {
            if (value === 0) return ""; // Если значение равно 0, вернуть пустую строку
            const hours = value / 60; // Оставляем значения в минутах, но делим на 60 для отображения в часах
            return `${hours.toFixed(1)}`; // Отображаем часы с одним знаком после запятой
        };

        // Преобразовать данные в массив строк (или отформатировать как нужно)
        return (
            <div
                className="graf-container"
                style={{
                    position: "relative", // Базовый для позиционирования
                    overflow: "hidden", // Запрещает выход за края (tooltip "застрянет" внутри)
                    maxWidth: "100%", // Адаптивно под Telegram PC
                }}
            >
                <React.Fragment>
                    <LineChart
                        xAxis={[
                            {
                                scaleType: "band",
                                data: xAxisData,
                                // Цвет подписей оси X
                                labelStyle: {
                                    fill: "var(--vkui--color_text_primary)",
                                },
                                tickLabelStyle: {
                                    fill: "var(--vkui--color_text_primary)",
                                },
                            },
                        ]}
                        yAxis={[
                            {
                                scaleType: "linear",
                                valueFormatter: yAxisFormatter,
                                // Цвет подписей оси Y
                                labelStyle: {
                                    fill: "var(--vkui--color_text_primary)",
                                },
                                tickLabelStyle: {
                                    fill: "var(--vkui--color_text_primary)",
                                },
                            },
                        ]}
                        series={[
                            {
                                curve: "linear",
                                data: waitTimeData1,
                                color: "red",
                                label: "Автомобиль",
                                valueFormatter: valueFormatterText,
                            },
                            {
                                curve: "linear",
                                data: waitTimeData2,
                                label: "Автобус",
                                valueFormatter: valueFormatterText,
                            },
                        ]}
                        // Цвет подписи легенды (если компонент поддерживает legend props)
                        slotProps={{
                            tooltip: {
                                sx: {
                                    maxWidth: 200, // Ограничение ширины для компактности
                                    whiteSpace: "normal",
                                    wordBreak: "break-word",
                                    fontSize: 12,
                                    padding: "6px 8px",
                                    background: "rgba(0,0,0,0.8)",
                                    color: "#fff",
                                    borderRadius: 8,
                                },
                                disablePortal: true, // Рендер внутри графика — ключевой фикс для PC/iframe
                                PopperProps: {
                                    modifiers: [
                                        {
                                            name: "flip", // Автоматически переключает сторону (справа → слева)
                                            options: {
                                                fallbackPlacements: [
                                                    "left",
                                                    "top",
                                                    "bottom",
                                                    "right",
                                                ], // Приоритеты сторон
                                            },
                                        },
                                        {
                                            name: "preventOverflow", // Не даёт улетать за границы окна/контейнера
                                            options: {
                                                boundary: "viewport", // Учитывать viewport Telegram (вместо 'window')
                                                mainAxis: true,
                                                altAxis: true,
                                                padding: 10, // Отступ от краёв
                                            },
                                        },
                                    ],
                                },
                            },
                        }}
                        width={350}
                        height={300}
                    />
                </React.Fragment>
            </div>
        );
    };

    const [statisticData, setStatisticData] = useState(null); // Добавить состояние для хранения статистики

    // Определение iOS и macOS
    const isIOS = () => {
        return /iPad|iPhone|iPod/.test(navigator.platform) && !window.MSStream;
    };

    const isMacOS = () => {
        return (
            /Macintosh|MacIntel|MacPPC|Mac68K/.test(navigator.platform) &&
            !isIOS()
        );
    };

    useEffect(() => {
        if (isIOS()) {
            document.documentElement.classList.add("ios");
        }
    }, []);

    // Функция для захвата изображения и отправки
    const captureAndShare = async () => {
        const shareButton = document.querySelector(".share-button");
        const shareText = document.querySelector(".share-text");

        if (shareButton) {
            shareButton.style.display = "none"; // Скрываем кнопку
            shareText.style.display = "block";
        }

        const element = document.getElementById("statistic-placeholder");

        // Задаём фон через CSS перед созданием снимка
        const root = document.documentElement;
        const rootStyles = getComputedStyle(root);
        const backgroundColor = rootStyles
            .getPropertyValue("--tg-theme-bg-color")
            .trim();

        element.style.backgroundColor = backgroundColor;

        const canvas = await html2canvas(element, { backgroundColor: null }); // Захватываем элемент

        // Преобразуем canvas в Blob и сохраняем
        canvas.toBlob(async (blob) => {
            const file = new File([blob], "border-crossing-info.jpg", {
                type: "image/jpeg",
            });

            if (isIOS()) {
                await navigator.share({
                    title: "Очереди на границах",
                    text: "Очереди на границах: @bordercrossingsbot",
                    files: [file],
                });
            } else {
                const formData = new FormData();
                formData.append("image", file);
                await BorderCrossingService.sendPhotoPost(formData);
            }
        });

        // Восстанавливаем кнопку
        if (shareButton) {
            shareButton.style.display = ""; // Восстанавливаем отображение кнопки
            shareText.style.display = "none";
        }
    };

    const [activeTab, setActiveTab] = useState("generalForecast");

    // Функция для рендера содержимого на основе активной вкладки
    const renderContent = () => {
        return formatStatistics(statisticData);
    };

    // Функция для рендера содержимого на основе активной вкладки
    const renderContentStat = () => {
        return dailyForecast(jsonData1);
    };

    useEffect(() => {
        const handleLoad = () => {
            setTimeout(() => {
                if (window.Ya && window.yaContextCb) {
                    window.yaContextCb.push(() => {
                        Ya.adfoxCode.create({
                            ownerId: 295558,
                            containerId: "adfox_174015303427275510",
                            params: {
                                pp: "h",
                                ps: "iwlo",
                                p2: "jijs",
                            },
                        });
                    });
                } else {
                    console.error("Ya или yaContextCb не определены");
                }
            }, 1000); // 3000 мс = 3 секунды
        };

        // Проверяем, уже загружена ли страница
        if (document.readyState === "complete") {
            handleLoad();
        } else {
            // Ждем полной загрузки страницы
            window.addEventListener("load", handleLoad);
        }

        // Очистка при размонтировании компонента
        return () => {
            window.removeEventListener("load", handleLoad);
        };
    }, []);

    useEffect(() => {
        const handleLoad = () => {
            setTimeout(() => {
                if (window.Ya && window.yaContextCb) {
                    window.yaContextCb.push(() => {
                        Ya.adfoxCode.create({
                            ownerId: 295558,
                            containerId: "adfox_174015319006385510",
                            params: {
                                pp: "h",
                                ps: "iwln",
                                p2: "jijs",
                            },
                        });
                    });
                } else {
                    console.error("Ya или yaContextCb не определены");
                }
            }, 1000); // 3000 мс = 3 секунды
        };

        // Проверяем, уже загружена ли страница
        if (document.readyState === "complete") {
            handleLoad();
        } else {
            // Ждем полной загрузки страницы
            window.addEventListener("load", handleLoad);
        }

        // Очистка при размонтировании компонента
        return () => {
            window.removeEventListener("load", handleLoad);
        };
    }, []);

    const themeParams = window.Telegram.WebApp.colorScheme;

    // Определяем, является ли текущая тема темной
    const isDarkTheme = themeParams === "dark";

    const [activeModal, setActiveModal] = useState(null);

    const [snackbar, setSnackbar] = useState(null);

    // Определяем стиль фильтра в зависимости от темы
    const iconFilter = isDarkTheme
        ? "invert(100%) sepia(100%) saturate(0%) hue-rotate(93deg) brightness(103%) contrast(103%)"
        : "none"; // Для светлой темы не применяем фильтр, оставляя иконку черной

    const handleSendCarQueue = () => {
        const countCarData = {
            border_crossing_id: id,
            count: countCar,
            route_reverse: isReverseRoute,
        };
        CarQueueService.createQueue(countCarData).then(() => {
            if (isReverseRoute) {
                setCarQueue((prev) => ({
                    ...prev,
                    carCountReverse: `${countCar} (0:00) назад`,
                }));
            } else {
                setCarQueue((prev) => ({
                    ...prev,
                    carCount: `${countCar} (0:00) назад`,
                }));
            }

            setActiveModal(null);
            // Покажите snackbar если нужно
        });
    };

    return (
        <div>
            {directionCrossing === undefined ||
            isBannedActions === undefined ? (
                <div className="loader-overlay">
                    <Flex
                        aria-busy={true}
                        aria-live="polite"
                        direction="column"
                        gap={32}
                        margin="auto"
                    >
                        <Spinner
                            style={{ color: "var(--vkui--color_text_primary)" }}
                            size="xl"
                            noColor={true}
                        />
                    </Flex>
                </div>
            ) : (
                <div>
                    <Panel>
                        <PanelAbstract
                            onClick={() => {
                                navigate(`/borderCrossing/${direction.id}`, {
                                    state: { direction },
                                });
                            }}
                            state={{ state: { direction } }}
                            path={`/borderCrossing/${direction.id}`}
                        >
                            {directionCrossing?.from_city.name} -{" "}
                            {directionCrossing?.to_city.name}
                        </PanelAbstract>

                        <div className="image-container">
                            <img
                                src={`/${directionCrossing?.header_image}`}
                                alt="header"
                                className="header-image"
                            />
                        </div>

                        <div
                            className="container"
                            style={{ paddingBottom: "70px" }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-around",
                                    alignItems: "stretch",
                                    gap: 12,
                                    marginBottom: "15px",
                                }}
                            >
                                {Number(id) === 5 && (
                                    <Tappable
                                        className="btn-crossing"
                                        style={{
                                            width: "35%",
                                            borderRadius: 14,
                                            background:
                                                "var(--vkui--color_background_secondary)",
                                        }}
                                        onClick={() => {
                                            navigate(
                                                `/borderCrossing/${id}/events`,
                                                {
                                                    state: {
                                                        directionCrossing,
                                                        direction,
                                                    },
                                                },
                                            );
                                            var data = {
                                                user_id: userId,
                                                platform: platform,
                                                action_type: `Перешел на страницу "События" погран-перехода ${id}`,
                                            };
                                            LogService.sendLog(
                                                `Перешел на страницу "События" погран-перехода ${id}`,
                                            );
                                            UserActionService.saveAction(data);
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                padding: 12,
                                            }}
                                        >
                                            <Icon28Flash
                                                style={{
                                                    width: "40%",
                                                    height: "38%",
                                                }}
                                            />
                                            <Spacing size={8} />
                                            <span style={{ fontWeight: 500 }}>
                                                События
                                            </span>
                                        </div>
                                    </Tappable>
                                )}

                                {Number(id) === 9 && (
                                    <Tappable
                                        className="btn-crossing"
                                        style={{
                                            width: "35%",
                                            borderRadius: 14,
                                            background:
                                                "var(--vkui--color_background_secondary)",
                                        }}
                                        onClick={() => {
                                            navigate(
                                                `/borderCrossing/${id}/events`,
                                                {
                                                    state: {
                                                        directionCrossing,
                                                        direction,
                                                    },
                                                },
                                            );
                                            var data = {
                                                user_id: userId,
                                                platform: platform,
                                                action_type: `Перешел на страницу "События" погран-перехода ${id}`,
                                            };
                                            LogService.sendLog(
                                                `Перешел на страницу "События" погран-перехода ${id}`,
                                            );
                                            UserActionService.saveAction(data);
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                padding: 12,
                                            }}
                                        >
                                            <Icon28Flash
                                                style={{
                                                    width: "40%",
                                                    height: "38%",
                                                }}
                                            />
                                            <Spacing size={8} />
                                            <span style={{ fontWeight: 500 }}>
                                                События
                                            </span>
                                        </div>
                                    </Tappable>
                                )}

                                {Number(id) === 10 && (
                                    <Tappable
                                        className="btn-crossing"
                                        style={{
                                            width: "35%",
                                            borderRadius: 14,
                                            background:
                                                "var(--vkui--color_background_secondary)",
                                        }}
                                        onClick={() => {
                                            navigate(
                                                `/borderCrossing/${id}/events`,
                                                {
                                                    state: {
                                                        directionCrossing,
                                                        direction,
                                                    },
                                                },
                                            );
                                            var data = {
                                                user_id: userId,
                                                platform: platform,
                                                action_type: `Перешел на страницу "События" погран-перехода ${id}`,
                                            };
                                            LogService.sendLog(
                                                `Перешел на страницу "События" погран-перехода ${id}`,
                                            );
                                            UserActionService.saveAction(data);
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                padding: 12,
                                            }}
                                        >
                                            <Icon28Flash
                                                style={{
                                                    width: "40%",
                                                    height: "38%",
                                                }}
                                            />
                                            <Spacing size={8} />
                                            <span style={{ fontWeight: 500 }}>
                                                События
                                            </span>
                                        </div>
                                    </Tappable>
                                )}

                                {Number(id) === 7 ||
                                Number(id) === 8 ||
                                Number(id) === 3 ||
                                Number(id) === 6 ? (
                                    <Tappable
                                        className="btn-crossing"
                                        style={{
                                            width: "35%",
                                            borderRadius: 14,
                                            background:
                                                "var(--vkui--color_background_secondary)",
                                        }}
                                        onClick={() => {
                                            navigate(
                                                `/borderCrossing/${id}/events`,
                                                {
                                                    state: {
                                                        directionCrossing,
                                                        direction,
                                                    },
                                                },
                                            );
                                            var data = {
                                                user_id: userId,
                                                platform: platform,
                                                action_type: `Перешел на страницу "События" погран-перехода ${id}`,
                                            };
                                            LogService.sendLog(
                                                `Перешел на страницу "События" погран-перехода ${id}`,
                                            );
                                            UserActionService.saveAction(data);
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                padding: 12,
                                            }}
                                        >
                                            <Icon28Flash
                                                style={{
                                                    width: "40%",
                                                    height: "38%",
                                                }}
                                            />
                                            <Spacing size={8} />
                                            <span style={{ fontWeight: 500 }}>
                                                События
                                            </span>
                                        </div>
                                    </Tappable>
                                ) : (
                                    <Tappable
                                        className="btn-crossing"
                                        style={{
                                            width: "35%",
                                            borderRadius: 14,
                                            background:
                                                "var(--vkui--color_background_secondary)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                        onClick={() => {
                                            navigate(
                                                `/borderCrossing/${id}/cameras`,
                                                {
                                                    state: {
                                                        directionCrossing,
                                                        direction,
                                                    },
                                                },
                                            );
                                            var data = {
                                                user_id: userId,
                                                platform: platform,
                                                action_type: `Перешел на страницу "Камеры" погран-перехода ${id}`,
                                            };
                                            UserActionService.saveAction(data);
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                padding: 12,
                                            }}
                                        >
                                            <Icon28CameraOutline
                                                style={{
                                                    width: "40%",
                                                    height: "38%",
                                                }}
                                            />
                                            <Spacing size={8} />
                                            <span style={{ fontWeight: 500 }}>
                                                Камеры
                                            </span>
                                        </div>
                                    </Tappable>
                                )}

                                <Tappable
                                    className="btn-crossing"
                                    style={{
                                        width: "35%",
                                        borderRadius: 14,
                                        background:
                                            "var(--vkui--color_background_secondary)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                    onClick={() => {
                                        navigate(
                                            `/articles/${article.id}/show`,
                                            {
                                                state: {
                                                    direction: direction,
                                                    directionCrossing:
                                                        directionCrossing,
                                                    path: "/borderCrossing/info/",
                                                },
                                            },
                                        );
                                        // var data = {
                                        //     user_id: userId,
                                        //     platform: platform,
                                        //     action_type: `Перешел на страницу telegraph ${directionCrossing.url_arcticle}`,
                                        // };
                                        // UserActionService.saveAction(data);
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            padding: 12,
                                        }}
                                    >
                                        <Icon28InfoOutline
                                            style={{
                                                width: "40%",
                                                height: "38%",
                                            }}
                                        />
                                        <Spacing size={8} />
                                        <span style={{ fontWeight: 500 }}>
                                            Информация
                                        </span>
                                    </div>
                                </Tappable>
                            </div>

                            {(directionCrossing.from_city.name === "Брест" ||
                                directionCrossing.to_city.name === "Брест" ||
                                directionCrossing.from_city.name ===
                                    "Каменный Лог" ||
                                directionCrossing.to_city.name ===
                                    "Каменный Лог" ||
                                directionCrossing.from_city.name ===
                                    "Бенякони" ||
                                directionCrossing.to_city.name ===
                                    "Бенякони") && (
                                <div id="adfox_174015303427275510"></div>
                            )}

                            {(directionCrossing.from_city.name ===
                                "Мамоново II" ||
                                directionCrossing.to_city.name ===
                                    "Мамоново II" ||
                                directionCrossing.from_city.name ===
                                    "Багратионовск" ||
                                directionCrossing.to_city.name ===
                                    "Багратионовск" ||
                                directionCrossing.from_city.name ===
                                    "Чернышевское" ||
                                directionCrossing.to_city.name ===
                                    "Чернышевское" ||
                                directionCrossing.from_city.name ===
                                    "Советск" ||
                                directionCrossing.to_city.name ===
                                    "Советск") && (
                                <div id="adfox_174015319006385510"></div>
                            )}

                            {directionCrossing?.from_city?.name ===
                                "Верхний Ларс" &&
                                directionCrossing.is_closed && (
                                    <div
                                        className="bel-container-inf report-title"
                                        style={{
                                            alignItems: "center",
                                            backgroundColor: "#fe0000",
                                            color: "white",
                                        }}
                                    >
                                        <Text
                                            weight="1"
                                            className={""}
                                            style={{ marginTop: 0 }}
                                        >
                                            {`Погран-переход закрыт`}
                                        </Text>
                                    </div>
                                )}

                            {(directionCrossing?.from_city?.country?.name ===
                                "Беларусь" ||
                                directionCrossing?.to_city?.country?.name ===
                                    "Беларусь") && (
                                <>
                                    {directionCrossing["cache"] != null && (
                                        <div className="bel-container-inf report-title">
                                            <div>
                                                <Text weight="1" className={""}>
                                                    {`Текущая очередь в зоне ожидания: ${directionCrossing["cache"].countCar}`}
                                                </Text>
                                            </div>
                                            <div className="time-container-title">
                                                <Text weight="1">
                                                    Предполагаемое время до
                                                    въезда в ПП:
                                                </Text>
                                                {
                                                    directionCrossing["cache"][
                                                        "time"
                                                    ]
                                                }
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            {(directionCrossing?.from_city?.country.name ===
                                "Беларусь" ||
                                directionCrossing?.to_city?.country.name ===
                                    "Беларусь") &&
                                (directionCrossing.to_city?.name ===
                                    "Бенякони" ||
                                    directionCrossing.from_city?.name ===
                                        "Бенякони") && (
                                    <>
                                        <div className="bel-container-inf report-title">
                                            <div
                                                style={{ textAlign: "center" }}
                                            >
                                                <Text
                                                    weight="1"
                                                    className={""}
                                                    style={{ color: "red" }}
                                                >
                                                    {
                                                        "Пункт пропуска закрыт до 30.11.2025 по решению литовской стороны."
                                                    }
                                                </Text>
                                            </div>
                                        </div>
                                    </>
                                )}

                            {(directionCrossing?.from_city?.country.name ===
                                "Польша" ||
                                directionCrossing?.to_city?.country.name ===
                                    "Польша") &&
                                directionCrossing["cachePoland"] != null && (
                                    <div className="bel-container-inf report-title">
                                        <div>
                                            <Text
                                                weight="1"
                                                className={""}
                                                style={{ fontSize: "15px" }}
                                            >
                                                {`Ожидание въезда на КПП с Польской стороны по информации Погрануправления РП на ${directionCrossing["cachePoland"].timeUpdate}:`}
                                            </Text>
                                        </div>

                                        <div className="time-container-title-poland">
                                            <div
                                                className={
                                                    "report-elem-logo-container stat-container-poland"
                                                }
                                            >
                                                <div
                                                    className={
                                                        "elem-poland-time"
                                                    }
                                                >
                                                    <IoCar size={28} />
                                                    {
                                                        directionCrossing[
                                                            "cachePoland"
                                                        ].timeCarFormatString
                                                    }
                                                </div>

                                                <div
                                                    className={
                                                        "elem-poland-time"
                                                    }
                                                >
                                                    <IoBus size={28} />
                                                    {
                                                        directionCrossing[
                                                            "cachePoland"
                                                        ].timeBusFormatString
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                            {directionCrossing?.from_city?.name ===
                                "Мамоново II" ||
                            directionCrossing?.from_city?.name ===
                                "Багратионовск" ||
                            directionCrossing?.from_city?.name ===
                                "Чернышевское" ||
                            directionCrossing?.from_city?.name ===
                                "Верхний Ларс" ? (
                                <div>
                                    <div className="bel-container-inf report-title">
                                        <div>
                                            <Text
                                                weight="1"
                                                className={""}
                                                style={{
                                                    marginBottom: "5%",
                                                    fontSize: "15px",
                                                }}
                                            >
                                                {`Количество автомобилей в очереди до КПП`}
                                            </Text>
                                        </div>

                                        <div className="time-container-title-poland">
                                            <div
                                                className={
                                                    "report-elem-logo-container stat-container-car-queue"
                                                }
                                            >
                                                <div
                                                    style={{
                                                        width: "60%",
                                                        display: "flex",
                                                        gap: "10px",
                                                        flexDirection: "column",
                                                    }}
                                                >
                                                    <div className="to">
                                                        <Avatar
                                                            size={20}
                                                            src={`/${directionCrossing.from_city.country.logo}`}
                                                        />
                                                        <Avatar
                                                            className={
                                                                "to-logo-size"
                                                            }
                                                            size={20}
                                                            src={`/to_logo.svg`}
                                                        />
                                                        <Avatar
                                                            size={20}
                                                            src={`/${directionCrossing.to_city.country.logo}`}
                                                        />

                                                        <Text
                                                            style={{
                                                                marginLeft:
                                                                    "2%",
                                                            }}
                                                        >
                                                            {
                                                                carQueue[
                                                                    "carCount"
                                                                ]
                                                            }
                                                        </Text>
                                                    </div>

                                                    <div className="to-reverse">
                                                        <Avatar
                                                            size={20}
                                                            src={`/${directionCrossing.to_city.country.logo}`}
                                                        />
                                                        <Avatar
                                                            className={
                                                                "to-logo-size"
                                                            }
                                                            size={20}
                                                            src={`/to_logo.svg`}
                                                        />
                                                        <Avatar
                                                            size={20}
                                                            src={`/${directionCrossing.from_city.country.logo}`}
                                                        />

                                                        <Text
                                                            style={{
                                                                marginLeft:
                                                                    "2%",
                                                            }}
                                                        >
                                                            {
                                                                carQueue[
                                                                    "carCountReverse"
                                                                ]
                                                            }
                                                        </Text>
                                                    </div>
                                                </div>

                                                <Button
                                                    size="s"
                                                    style={{ width: "40%" }}
                                                    disabled={
                                                        isBannedActions
                                                            ?.create_queue
                                                            ?.isBanned
                                                    }
                                                    onClick={() =>
                                                        setActiveModal(
                                                            "carQueueModal",
                                                        )
                                                    }
                                                >
                                                    Сообщить
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                directionCrossing?.from_city?.name !==
                                    "Советск" && (
                                    <div>
                                        <div
                                            className="bel-container-inf report-title"
                                            style={{ marginTop: "8px" }}
                                        >
                                            <div>
                                                <Text
                                                    weight="1"
                                                    className={""}
                                                    style={{
                                                        marginBottom: "5%",
                                                        fontSize: "15px",
                                                    }}
                                                >
                                                    {`Количество автомобилей в очереди до КПП`}
                                                </Text>
                                            </div>

                                            <div
                                                className="time-container-title-poland"
                                                style={{ marginTop: "5%" }}
                                            >
                                                <div
                                                    className={
                                                        "report-elem-logo-container stat-container-car-queue"
                                                    }
                                                >
                                                    <div
                                                        style={{ width: "60%" }}
                                                    >
                                                        <div className="to-reverse">
                                                            <Avatar
                                                                size={20}
                                                                src={`/${directionCrossing.to_city.country.logo}`}
                                                            />
                                                            <Avatar
                                                                className={
                                                                    "to-logo-size"
                                                                }
                                                                size={20}
                                                                src={`/to_logo.svg`}
                                                            />
                                                            <Avatar
                                                                size={20}
                                                                src={`/${directionCrossing.from_city.country.logo}`}
                                                            />

                                                            <Text
                                                                style={{
                                                                    marginLeft:
                                                                        "2%",
                                                                }}
                                                            >
                                                                {
                                                                    carQueue[
                                                                        "carCountReverse"
                                                                    ]
                                                                }
                                                            </Text>
                                                        </div>
                                                    </div>

                                                    <Button
                                                        size="s"
                                                        style={{ width: "40%" }}
                                                        disabled={
                                                            isBannedActions
                                                                .create_queue
                                                                .isBanned
                                                        }
                                                        onClick={() =>
                                                            setActiveModal(
                                                                "carQueueModal",
                                                            )
                                                        }
                                                    >
                                                        Сообщить
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            )}

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    gap: "10px",
                                    marginTop: "5%",
                                }}
                            >
                                <Button
                                    size="m"
                                    style={{ width: "50%" }}
                                    onClick={handleShowStatistics}
                                >
                                    Прогноз
                                </Button>

                                <Button
                                    size="m"
                                    style={{ width: "50%" }}
                                    onClick={fetchData1}
                                >
                                    Статистика
                                </Button>

                                {/* VKUI-модалка со статистикой */}
                            </div>

                            <div className="report-container-title">
                                <Text weight="1">Отчёты о прохождении</Text>
                                <Text
                                    weight="1"
                                    className={"link-report"}
                                    onClick={() => {
                                        // Проверяем, что пользователь не заблокирован для действия "create_report"
                                        if (
                                            !isBannedActions["create_report"][
                                                "isBanned"
                                            ]
                                        ) {
                                            // Если не заблокирован, выполняем навигацию
                                            navigate(
                                                `/borderCrossing/${id}/reports`,
                                                {
                                                    state: {
                                                        directionCrossing,
                                                        direction,
                                                    },
                                                },
                                            );

                                            var data = {
                                                user_id: userId,
                                                platform: platform,
                                                action_type: `Перешел на страницу со всеми отчетами погран-перехода ${id}`,
                                            };

                                            // Сохраняем действие
                                            UserActionService.saveAction(data);
                                        } else {
                                            // Если заблокирован, можно выполнить другие действия, если нужно, или ничего не делать
                                            console.log(
                                                "Пользователь заблокирован от просмотра отчетов.",
                                            );
                                        }
                                    }}
                                >
                                    Смотреть все
                                </Text>
                            </div>

                            <List
                                onClick={() => {
                                    if (
                                        !isBannedActions["create_report"][
                                            "isBanned"
                                        ]
                                    ) {
                                        // Если не заблокирован, выполняем навигацию
                                        navigate(
                                            `/borderCrossing/${id}/reports`,
                                            {
                                                state: {
                                                    directionCrossing,
                                                    direction,
                                                },
                                            },
                                        );

                                        var data = {
                                            user_id: userId,
                                            platform: platform,
                                            action_type: `Перешел на страницу со всеми отчетами погран-перехода ${id}`,
                                        };

                                        // Сохраняем действие
                                        UserActionService.saveAction(data);
                                    } else {
                                        // Если заблокирован, можно выполнить другие действия, если нужно, или ничего не делать
                                        console.log(
                                            "Пользователь заблокирован от просмотра отчетов.",
                                        );
                                    }
                                }}
                                className={"report-list"}
                            >
                                {reports.map((report, index) => {
                                    const exitTime = new Date(
                                        report.checkpoint_exit,
                                    );
                                    const options = {
                                        day: "2-digit",
                                        month: "2-digit",
                                        year: "numeric",
                                    };
                                    const formatter = new Intl.DateTimeFormat(
                                        "ru-RU",
                                        options,
                                    );
                                    const formattedDate =
                                        formatter.format(exitTime);

                                    return (
                                        <div
                                            className="border-crossing-container"
                                            key={index}
                                        >
                                            <div
                                                className={
                                                    "border-info-container"
                                                }
                                            >
                                                <div
                                                    className={
                                                        "avatar-stack-report"
                                                    }
                                                    style={{ display: "flex" }}
                                                >
                                                    <React.Fragment>
                                                        {!report.is_flipped_direction ? (
                                                            <div
                                                                className={
                                                                    "report-elem-logo-container"
                                                                }
                                                            >
                                                                <Avatar
                                                                    size={20}
                                                                    src={`/${directionCrossing.from_city.country.logo}`}
                                                                />
                                                                <Avatar
                                                                    className={
                                                                        "to-logo-size"
                                                                    }
                                                                    size={20}
                                                                    src={`/to_logo.svg`}
                                                                />
                                                                <Avatar
                                                                    size={20}
                                                                    src={`/${directionCrossing.to_city.country.logo}`}
                                                                />
                                                            </div>
                                                        ) : (
                                                            <div
                                                                className={
                                                                    "report-elem-logo-container"
                                                                }
                                                            >
                                                                <Avatar
                                                                    size={20}
                                                                    src={`/${directionCrossing.to_city.country.logo}`}
                                                                />
                                                                <Avatar
                                                                    className={
                                                                        "to-logo-size"
                                                                    }
                                                                    size={20}
                                                                    src={`/to_logo.svg`}
                                                                />
                                                                <Avatar
                                                                    size={20}
                                                                    src={`/${directionCrossing.from_city.country.logo}`}
                                                                />
                                                            </div>
                                                        )}
                                                    </React.Fragment>
                                                </div>
                                                <Text
                                                    weight="3"
                                                    className={"text-card"}
                                                    style={{ marginTop: "0" }}
                                                >
                                                    {
                                                        report.time_difference_text
                                                    }
                                                </Text>
                                            </div>
                                            <Text
                                                weight="3"
                                                style={{ marginTop: "0" }}
                                            >
                                                {formattedDate}
                                            </Text>
                                        </div>
                                    );
                                })}
                            </List>

                            {directionCrossing?.from_city?.name ===
                                "Верхний Ларс" &&
                            (userId === 747551551 || userId === 241666959) &&
                            !directionCrossing?.is_closed ? (
                                <Button
                                    mode="filled"
                                    size="s"
                                    onClick={() => {
                                        BorderCrossingService.updateStatus({
                                            borderсrossingId:
                                                directionCrossing.id,
                                            status: true,
                                        })
                                            .then((response) => {
                                                directionCrossing.is_closed = true;

                                                setSnackbar(
                                                    <Snackbar
                                                        onClose={() =>
                                                            setSnackbar(null)
                                                        }
                                                        duration={3000} // Автозакрытие через 3 секунды
                                                    >
                                                        Статус погран-перехода
                                                        успешно обновлён
                                                        (закрыт).
                                                    </Snackbar>,
                                                );
                                            })
                                            .catch((error) => {
                                                console.error(
                                                    "Ошибка при изменении статуса.",
                                                    error,
                                                );
                                                alert(
                                                    "Ошибка при изменении статуса.",
                                                );
                                            });
                                    }}
                                >
                                    Закрыть погран-переход
                                </Button>
                            ) : (
                                directionCrossing?.from_city?.name ===
                                    "Верхний Ларс" &&
                                (userId || userId) &&
                                directionCrossing?.is_closed && (
                                    <Button
                                        mode="filled"
                                        size="s"
                                        onClick={() => {
                                            BorderCrossingService.updateStatus({
                                                borderсrossingId:
                                                    directionCrossing.id,
                                                status: false,
                                            })
                                                .then((response) => {
                                                    directionCrossing.is_closed = false;

                                                    setSnackbar(
                                                        <Snackbar
                                                            onClose={() =>
                                                                setSnackbar(
                                                                    null,
                                                                )
                                                            }
                                                            duration={3000}
                                                        >
                                                            Статус
                                                            погран-перехода
                                                            успешно обновлён
                                                            (открыт).
                                                        </Snackbar>,
                                                    );
                                                })
                                                .catch((error) => {
                                                    console.error(
                                                        "Ошибка при изменении статуса.",
                                                        error,
                                                    );
                                                    alert(
                                                        "Ошибка при изменении статуса.",
                                                    );
                                                });
                                        }}
                                    >
                                        Открыть погран-переход
                                    </Button>
                                )
                            )}

                            {directionCrossing.chatId != null && (
                                <div
                                    className="bottom-button-chattg-container"
                                    onClick={() => {
                                        var data = {
                                            user_id: userId,
                                            platform: platform,
                                            action_type: `Перешел в телеграм канал ${directionCrossing.chatId}`,
                                        };

                                        UserActionService.saveAction(data);
                                    }}
                                >
                                    <ExternalActionButton
                                        url={`https://t.me/${directionCrossing.chatId}`}
                                        text="Перейти в канал"
                                        before={
                                            <Avatar
                                                size={24}
                                                src={`/${directionCrossing.chatLogo}`}
                                            />
                                        }
                                        platform={platform}
                                    />
                                </div>
                            )}

                            {/*{platform === "vk" &&*/}
                            {/*directionCrossing.vk_chat != null ? (*/}
                            {/*    <div*/}
                            {/*        className="bottom-button-chattg-container"*/}
                            {/*        onClick={() => {*/}
                            {/*            var data = {*/}
                            {/*                user_id: userId,*/}
                            {/*                platform: platform,*/}
                            {/*                action_type: `Перешел в vk канал ${directionCrossing.vk_chat}`,*/}
                            {/*            };*/}

                            {/*            UserActionService.saveAction(data);*/}
                            {/*        }}*/}
                            {/*    >*/}
                            {/*        <ExternalActionButton*/}
                            {/*            url={`${directionCrossing.vk_chat}`}*/}
                            {/*            text="Перейти в канал"*/}
                            {/*            before={*/}
                            {/*                <Avatar*/}
                            {/*                    size={24}*/}
                            {/*                    src={`/${directionCrossing.chatLogo}`}*/}
                            {/*                />*/}
                            {/*            }*/}
                            {/*            platform={platform}*/}
                            {/*        />*/}
                            {/*    </div>*/}
                            {/*) : directionCrossing.chatId != null ? (*/}
                            {/*    <div*/}
                            {/*        className="bottom-button-chattg-container"*/}
                            {/*        onClick={() => {*/}
                            {/*            var data = {*/}
                            {/*                user_id: userId,*/}
                            {/*                platform: platform,*/}
                            {/*                action_type: `Перешел в телеграм канал ${directionCrossing.chatId}`,*/}
                            {/*            };*/}

                            {/*            UserActionService.saveAction(data);*/}
                            {/*        }}*/}
                            {/*    >*/}
                            {/*        <ExternalActionButton*/}
                            {/*            url={`https://t.me/${directionCrossing.chatId}`}*/}
                            {/*            text="Перейти в канал"*/}
                            {/*            before={*/}
                            {/*                <Avatar*/}
                            {/*                    size={24}*/}
                            {/*                    src={`/${directionCrossing.chatLogo}`}*/}
                            {/*                />*/}
                            {/*            }*/}
                            {/*            platform={platform}*/}
                            {/*        />*/}
                            {/*    </div>*/}
                            {/*) : null}*/}

                            <MainButton
                                onClick={handleMainButtonClick}
                                content={"Добавить отчет"}
                            />
                        </div>
                    </Panel>
                </div>
            )}

            <ModalRoot
                activeModal={activeModal}
                onClose={() => setActiveModal(null)}
            >
                {directionCrossing?.from_city?.name === "Мамоново II" ||
                directionCrossing?.from_city?.name === "Багратионовск" ||
                directionCrossing?.from_city?.name === "Чернышевское" ||
                directionCrossing?.from_city?.name === "Верхний Ларс" ? (
                    <ModalCard
                        title={"Количество автомобилей в очереди до КПП"}
                        id="carQueueModal"
                        header="Количество автомобилей в очереди до КПП"
                        onClose={() => setActiveModal(null)}
                        actions={[
                            <Button
                                size="l"
                                mode="primary"
                                stretched
                                onClick={handleSendCarQueue}
                            >
                                Отправить
                            </Button>,
                        ]}
                    >
                        <Placeholder
                            id="statistic-placeholder"
                            className="statistic-placeholder"
                        >
                            <Text
                                className="choose-direction-title"
                                style={{ marginBottom: 12 }}
                            >
                                Выберите направление
                            </Text>
                            <Group mode="plain" style={{ marginBottom: 16 }}>
                                <Cell
                                    Component="label"
                                    before={
                                        <Radio
                                            checked={!isReverseRoute}
                                            name="route"
                                            value="false"
                                            onChange={() =>
                                                setReverseRoute(false)
                                            }
                                        />
                                    }
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                        }}
                                        className={"route-container"}
                                    >
                                        <Avatar
                                            size={20}
                                            src={`/${directionCrossing.from_city.country.logo}`}
                                        />
                                        <Avatar
                                            className="to-logo-size"
                                            size={20}
                                            src="/to_logo.svg"
                                        />
                                        <Avatar
                                            size={20}
                                            src={`/${directionCrossing.to_city.country.logo}`}
                                        />
                                    </div>
                                </Cell>
                                <Cell
                                    Component="label"
                                    before={
                                        <Radio
                                            checked={!!isReverseRoute}
                                            name="route"
                                            value="true"
                                            onChange={() =>
                                                setReverseRoute(true)
                                            }
                                        />
                                    }
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                        }}
                                        className={"route-container"}
                                    >
                                        <Avatar
                                            size={20}
                                            src={`/${directionCrossing.to_city.country.logo}`}
                                        />
                                        <Avatar
                                            className="to-logo-size"
                                            size={20}
                                            src="/to_logo.svg"
                                        />
                                        <Avatar
                                            size={20}
                                            src={`/${directionCrossing.from_city.country.logo}`}
                                        />
                                    </div>
                                </Cell>
                            </Group>
                            <Text style={{ marginBottom: 8 }}>
                                Укажите количество автомобилей в очереди до КПП
                            </Text>
                            <Input
                                style={{ width: "100%", marginBottom: 8 }}
                                type="number"
                                value={countCar}
                                onChange={(e) => setCountCar(e.target.value)}
                                placeholder="Количество автомобилей в очереди до КПП"
                                defaultValue="0"
                            />
                        </Placeholder>
                    </ModalCard>
                ) : (
                    directionCrossing?.from_city?.name !== "Советск" && (
                        <ModalCard
                            id="carQueueModal"
                            header="Количество автомобилей в очереди до КПП"
                            onClose={() => setActiveModal(null)}
                            actions={[
                                <Button
                                    size="l"
                                    mode="primary"
                                    stretched
                                    onClick={() => {
                                        const countCarData = {
                                            border_crossing_id: id,
                                            count: countCar,
                                            route_reverse: true,
                                        };
                                        CarQueueService.createQueue(
                                            countCarData,
                                        ).then((response) => {
                                            if (isReverseRoute) {
                                                setCarQueue((prev) => ({
                                                    ...prev,
                                                    carCountReverse: `${countCar} (0:00) назад`,
                                                }));
                                            } else {
                                                setCarQueue((prev) => ({
                                                    ...prev,
                                                    carCount: `${countCar} (0:00) назад`,
                                                }));
                                            }

                                            setActiveModal(null);
                                            // показать Snackbar или любое подтверждение по желанию
                                        });
                                    }}
                                >
                                    Отправить
                                </Button>,
                            ]}
                        >
                            <Placeholder
                                id="statistic-placeholder"
                                className="statistic-placeholder"
                            >
                                <Text className="choose-direction-title">
                                    Выберите направление
                                </Text>

                                <form>
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Cell
                                            Component="label"
                                            before={
                                                <Radio
                                                    name="radio"
                                                    value="true"
                                                    checked={isReverseRoute}
                                                    onChange={() =>
                                                        setReverseRoute(true)
                                                    }
                                                />
                                            }
                                            multiline
                                        >
                                            <div
                                                className="route-container"
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                }}
                                            >
                                                <Avatar
                                                    size={20}
                                                    src={`/${directionCrossing.to_city.country.logo}`}
                                                />
                                                <Avatar
                                                    className="to-logo-size"
                                                    size={20}
                                                    src="/to_logo.svg"
                                                />
                                                <Avatar
                                                    size={20}
                                                    src={`/${directionCrossing.from_city.country.logo}`}
                                                />
                                            </div>
                                        </Cell>
                                    </div>
                                </form>

                                {(isMacOS?.() || isIOS?.()) && (
                                    <Text>
                                        Укажите количество автомобилей в очереди
                                        до КПП
                                    </Text>
                                )}

                                <Input
                                    style={{ width: "90%" }}
                                    header="Количество автомобилей в очереди до КПП"
                                    name="countCar"
                                    type="number"
                                    value={countCar}
                                    onChange={(e) =>
                                        setCountCar(e.target.value)
                                    }
                                    placeholder="Количество автомобилей в очереди до КПП"
                                    defaultValue="0"
                                />
                            </Placeholder>
                        </ModalCard>
                    )
                )}

                <ModalCard
                    id="forecastModal"
                    header="Прогноз прохождения пункта пропуска"
                    title={
                        <div>
                            Прогноз прохождения пункта пропуска
                            <br />
                            {directionCrossing?.from_city.name} -{" "}
                            {directionCrossing?.to_city.name}
                        </div>
                    }
                    onClose={() => setActiveModal(null)}
                >
                    {statisticData ? (
                        <Placeholder
                            id="statistic-placeholder"
                            className="statistic-placeholder"
                            header={
                                <>
                                    {activeTab === "generalForecast" ? (
                                        <Group>
                                            <Text
                                                weight="3"
                                                style={{ fontSize: 15 }}
                                            >
                                                Прогноз построен на основе
                                                отчетов о прохождении пункта
                                                пропуска.
                                            </Text>
                                            <br />
                                            <Text
                                                weight="1"
                                                style={{ fontSize: 14 }}
                                            >
                                                Добавляя отчеты, вы значительно
                                                улучшаете точность прогноза.
                                            </Text>
                                        </Group>
                                    ) : (
                                        <Group>
                                            <Text weight="1">
                                                В обратном направлении:
                                            </Text>
                                            <Switch
                                                checked={isFlippedDirection}
                                                onChange={() =>
                                                    setFlippedDirection(
                                                        !isFlippedDirection,
                                                    )
                                                }
                                                style={{ marginBottom: 8 }}
                                            />
                                            <Text
                                                weight="3"
                                                style={{ fontSize: 15 }}
                                            >
                                                Прогноз времени ожидания въезда
                                                на КПП в ближайшие 24 часа по
                                                данным Погрануправления РП
                                            </Text>
                                        </Group>
                                    )}
                                    <h4 id="share-text" className="share-text">
                                        Очереди на границах: @bordercrossingsbot
                                    </h4>
                                </>
                            }
                        >
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                {renderContent()}
                            </div>
                            <Text>
                                Прогноз построен на основе отчетов о прохождении
                                пункта пропуска.
                            </Text>
                            <Text>
                                <strong>
                                    Добавляя отчеты, вы значительно улучшаете
                                    точность прогноза.
                                </strong>
                            </Text>
                        </Placeholder>
                    ) : (
                        <Placeholder
                            id="statistic-placeholder"
                            className="statistic-placeholder"
                            header={
                                <Group>
                                    <Text weight="3" style={{ fontSize: 15 }}>
                                        Прогноз построен на основе отчетов о
                                        прохождении пункта пропуска.
                                    </Text>
                                    <br />
                                    <Text weight="1" style={{ fontSize: 14 }}>
                                        Добавляя отчеты, вы значительно
                                        улучшаете точность прогноза.
                                    </Text>
                                </Group>
                            }
                        >
                            <Text weight="1">Нет данных</Text>
                        </Placeholder>
                    )}
                </ModalCard>

                <ModalCard
                    id="statisticModal"
                    onClose={() => setActiveModal(null)}
                    style={{
                        maxWidth: 420,
                        margin: "0 auto",
                    }}
                >
                    {jsonData1 ? (
                        <Placeholder
                            id="statistic-placeholder"
                            className="statistic-placeholder"
                            style={{ paddingTop: "10px" }}
                            header={null}
                        >
                            <div style={{ height: "78vh" }}>
                                <Text weight="1">
                                    Статистика прохождения пункта пропуска
                                </Text>
                                <div>{renderContentStat()}</div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        flexDirection: "column",
                                        margin: "0px 25px",
                                    }}
                                >
                                    {/* Строка направления */}
                                    <Text
                                        weight="1"
                                        style={{
                                            marginBottom: 8,
                                            fontSize: "15px",
                                            color: "var(--vkui--color_text_primary)",
                                        }}
                                    >
                                        {isFlippedDirection
                                            ? `${directionCrossing.to_city.name} - ${directionCrossing.from_city.name}`
                                            : `${directionCrossing.from_city.name} - ${directionCrossing.to_city.name}`}
                                    </Text>

                                    {/* Лейбл + Switch */}
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            marginBottom: 8,
                                        }}
                                    >
                                        <Text
                                            weight="1"
                                            style={{
                                                marginRight: 8,
                                                fontSize: "15px",
                                            }}
                                        >
                                            В обратном направлении:
                                        </Text>
                                        <Switch
                                            checked={isFlippedDirection}
                                            onChange={() =>
                                                setFlippedDirection(
                                                    !isFlippedDirection,
                                                )
                                            }
                                        />
                                    </div>

                                    {/* Описание периода */}
                                    <Text
                                        weight="3"
                                        style={{
                                            marginBottom: 6,
                                            fontSize: "15px",
                                        }}
                                    >
                                        Статистика за последние 7 дней на основе
                                        отчетов о прохождении пункта пропуска
                                    </Text>
                                    <Text
                                        weight="1"
                                        style={{
                                            fontSize: 14,
                                        }}
                                    >
                                        Добавляя отчеты, вы значительно
                                        улучшаете статистику.
                                    </Text>
                                </div>
                            </div>
                        </Placeholder>
                    ) : (
                        <Placeholder
                            id="statistic-placeholder"
                            className="statistic-placeholder"
                            header={null}
                        >
                            <Text
                                weight="3"
                                style={{ fontSize: 15, marginBottom: 6 }}
                            >
                                Прогноз построен на основе отчетов о прохождении
                                пункта пропуска.
                            </Text>
                            <Text
                                weight="1"
                                style={{ fontSize: 14, marginBottom: 6 }}
                            >
                                Добавляя отчеты, вы значительно улучшаете
                                точность прогноза.
                            </Text>
                            <Text weight="1">Нет данных</Text>
                        </Placeholder>
                    )}
                </ModalCard>
            </ModalRoot>

            {snackbar}
        </div>
    );
}

/**
 * Функция для склонения слова "час" в зависимости от числа.
 * @param {number} count - Число, для которого нужно склонить слово.
 * @returns {string} - Склоненное слово "час" в зависимости от числа.
 */
export function declensionHours(count) {
    const number = Math.abs(count) % 100; // Берем абсолютное значение и последние две цифры
    const lastDigit = number % 10; // Последняя цифра

    if (number > 10 && number < 20) {
        // Если число от 11 до 19 включительно
        return `${count} часов`;
    }

    switch (lastDigit) {
        case 1:
            return `${count} час`;
        case 2:
        case 3:
        case 4:
            return `${count} часа`;
        default:
            return `${count} часов`;
    }
}

/**
 * Функция для склонения слова "минута" в зависимости от числа.
 * @param {number} count - Число, для которого нужно склонить слово.
 * @returns {string} - Склоненное слово "минута" в зависимости от числа.
 */
export function declensionMinutes(count) {
    const number = Math.abs(count) % 100; // Берем абсолютное значение и последние две цифры
    const lastDigit = number % 10; // Последняя цифра

    if (number > 10 && number < 20) {
        // Если число от 11 до 19 включительно
        return `${count} минут`;
    }

    switch (lastDigit) {
        case 1:
            return `${count} минута`;
        case 2:
        case 3:
        case 4:
            return `${count} минуты`;
        default:
            return `${count} минут`;
    }
}
