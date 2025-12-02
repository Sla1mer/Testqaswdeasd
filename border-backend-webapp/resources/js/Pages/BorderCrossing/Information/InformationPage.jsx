import React from "react";
import { AppRoot, Avatar, Cell, Group, List, Panel } from "@vkontakte/vkui";
import { useLocation, useNavigate } from "react-router-dom";
import { PanelAbstract } from "@/shared/panel/panel.jsx";

export default function InformationPage() {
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

    const openUrlInNewTab = (url) => {
        if (url) {
            window.open(url, "_blank", "noopener,noreferrer");
        }
    };

    return (
        <AppRoot>
            <Panel>
                {/*<PanelHeader before={<PanelHeaderBack onClick={handleBack} />}>*/}
                {/*    Информация*/}
                {/*</PanelHeader>*/}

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
                    Информация
                </PanelAbstract>

                <Group>
                    {direction?.info !== undefined && (
                        <List>
                            {direction.info.map((doc, index) => {
                                if (doc.type === "document") {
                                    return (
                                        <Cell
                                            key={index}
                                            before={
                                                <Avatar
                                                    size={40}
                                                    src={`/passport.png`}
                                                />
                                            }
                                            after={
                                                <img
                                                    src={`/continue.svg`}
                                                    alt=">"
                                                />
                                            }
                                            subtitle="Документы, необходимые для пересечаения границы"
                                            onClick={() =>
                                                openUrlInNewTab(doc.url)
                                            }
                                        >
                                            Документы
                                        </Cell>
                                    );
                                } else if (
                                    doc.type === "import-export-standart"
                                ) {
                                    return (
                                        <Cell
                                            key={index}
                                            before={
                                                <Avatar
                                                    size={40}
                                                    src={`/wine-bottle.png`}
                                                />
                                            }
                                            after={
                                                <img
                                                    src={`/continue.svg`}
                                                    alt=">"
                                                />
                                            }
                                            subtitle="Информация о разрешениях и нормах ввоза/вывоза через границу"
                                            onClick={() =>
                                                openUrlInNewTab(doc.url)
                                            }
                                        >
                                            Нормы ввоза/вывоза
                                        </Cell>
                                    );
                                } else {
                                    return (
                                        <Cell
                                            key={index}
                                            before={
                                                <Avatar
                                                    size={40}
                                                    src={`/bindle.png`}
                                                />
                                            }
                                            after={
                                                <img
                                                    src={`/continue.svg`}
                                                    alt=">"
                                                />
                                            }
                                            subtitle="Пересечение границы по Упрощенному Транзитному Документу"
                                            onClick={() =>
                                                openUrlInNewTab(doc.url)
                                            }
                                        >
                                            УТД
                                        </Cell>
                                    );
                                }
                            })}
                        </List>
                    )}
                </Group>
            </Panel>
        </AppRoot>
    );
}
