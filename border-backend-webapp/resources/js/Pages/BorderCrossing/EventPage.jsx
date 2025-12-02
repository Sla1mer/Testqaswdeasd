import "./styles.css";
import "./border-info-styles.css";
import React, { useEffect, useState } from "react";
import {
    AppRoot,
    Flex,
    Panel,
    SimpleCell,
    Spinner,
    Text,
} from "@vkontakte/vkui";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import EventService from "@/API/EventService.js";
import { PanelAbstract } from "@/shared/panel/panel.jsx";

export default function EventPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const directionCrossing = location.state?.directionCrossing;
    const direction = location.state?.direction;

    // Обработка кнопки "назад"
    const handleBack = () => {
        navigate(`/borderCrossing/info/${directionCrossing.id}`, {
            state: {
                direction: direction,
                directionCrossing: directionCrossing,
            },
        });
    };

    const [events, setEvents] = useState();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const directionIdNumber = Number(id);
        EventService.getAll(directionIdNumber)
            .then((r) => {
                if (!(r instanceof Error)) {
                    setEvents(r);
                }
            })
            .catch((error) => {
                console.error("Ошибка при получении отчётов:", error);
            })
            .finally(() => setLoading(false));
    }, [id]);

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

    return (
        <AppRoot>
            <Panel>
                <PanelAbstract
                    onClick={handleBack}
                    state={{
                        state: {
                            direction: direction,
                            directionCrossing: directionCrossing,
                        },
                    }}
                    path={`/borderCrossing/info/${directionCrossing.id}`}
                >
                    {directionCrossing
                        ? `События ${directionCrossing.from_city.name} - ${directionCrossing.to_city.name}`
                        : "События"}
                </PanelAbstract>

                <div className="container">
                    {loading ||
                    directionCrossing === undefined ||
                    events === undefined ? (
                        <Flex
                            aria-busy={true}
                            aria-live="polite"
                            direction="column"
                            gap={32}
                            margin="auto"
                        >
                            <Spinner
                                style={{
                                    color: "var(--vkui--color_text_primary)",
                                }}
                                size="xl"
                                noColor={true}
                            />
                        </Flex>
                    ) : events.length !== 0 ? (
                        <>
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

                            {events.map((event, index) => {
                                let firstString = "";
                                if (event.category === "cat_time_queue") {
                                    firstString += "🏁";
                                } else {
                                    firstString += "🛂";
                                }
                                if (event.transport === "car") {
                                    firstString += "🚗";
                                } else if (event.transport === "bus") {
                                    firstString += "🚌";
                                }
                                return (
                                    <SimpleCell key={index} multiline>
                                        <Text weight="1">
                                            {firstString}{" "}
                                            {event.formatted_datetime}
                                        </Text>
                                        <Text>{event.text_final}</Text>
                                    </SimpleCell>
                                );
                            })}
                        </>
                    ) : (
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <Text weight="1">Нет данных</Text>
                        </div>
                    )}
                </div>
            </Panel>
        </AppRoot>
    );
}
