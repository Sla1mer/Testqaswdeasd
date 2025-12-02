import React, { useEffect, useState } from "react";
import {
    Avatar,
    Caption,
    Flex,
    Group,
    Panel,
    SimpleCell,
    Spinner,
    Text,
    Title,
    useColorScheme,
} from "@vkontakte/vkui";
import { Icon24ChevronRight } from "@vkontakte/icons";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import UserActionService from "@/API/UserActionService.js";
import BorderCrossingService from "@/API/BorderCrossingService.js";
import { useUser } from "@/abstract/UserContext.jsx";
import { PanelAbstract } from "@/shared/panel/panel.jsx";
import ArticlesService from "@/API/ArticlesService.js";

export default function BorderCrossing() {
    const [directionCrossings, setDirectionCrossings] = useState([]);
    const [articles, setArticles] = useState([]);
    const [directionLoading, setDirectionLoading] = useState(true);
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { userId, firstname, platform, loading } = useUser();

    const direction = location.state?.direction;

    useEffect(() => {
        if (!id) return;
        const directionIdNumber = Number(id);
        ArticlesService.showByDirectionId(directionIdNumber).then((r) => {
            if (!(r instanceof Error)) {
                setArticles(r);
            }
        });
    }, [id]);

    useEffect(() => {
        if (!id) return;
        const directionIdNumber = Number(id);
        BorderCrossingService.getAllById(directionIdNumber).then((r) => {
            if (!(r instanceof Error)) {
                setDirectionCrossings(r);
                console.log(r);

                const data = {
                    user_id: userId,
                    platform: platform,
                    action_type: `Перешел на страницу Направления ${directionIdNumber}`,
                };
                UserActionService.saveAction(data);

                setDirectionLoading(false);
            }
        });
    }, [id]);

    const openUrlInNewTab = (url) => {
        if (url) {
            window.open(url, "_blank", "noopener,noreferrer");
        }
    };

    const colorScheme = useColorScheme();

    return (
        <Panel>
            {directionLoading || !directionCrossings ? (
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
                <>
                    <PanelAbstract
                        onClick={() => {
                            navigate(`/`);
                        }}
                        path={`/`}
                    >
                        {direction?.name || "Переходы"}
                    </PanelAbstract>

                    {direction?.image && (
                        <div
                            style={{
                                width: "100%",
                                overflow: "hidden",
                                maxHeight: 220,
                            }}
                        >
                            <img
                                src={
                                    colorScheme === "light"
                                        ? `/${direction.image}`
                                        : `/${direction.image_dark}`
                                }
                                alt="header"
                                style={{
                                    width: "100%",
                                    objectFit: "cover",
                                    borderRadius: 8,
                                    maxHeight: 220,
                                }}
                            />
                        </div>
                    )}

                    <div className={"container"} style={{ marginTop: "0" }}>
                        <Group
                            header={
                                <Title level="2" style={{ padding: "12px 0" }}>
                                    Пограничные переходы
                                </Title>
                            }
                        >
                            {directionCrossings.length === 0 ? (
                                <Text>Переходы не найдены</Text>
                            ) : (
                                directionCrossings.map(
                                    (directionCros, index) => (
                                        <SimpleCell
                                            key={directionCros.id}
                                            after={<Icon24ChevronRight />}
                                            style={{ marginBottom: "12px" }}
                                            before={
                                                <>
                                                    {directionCros.from_city
                                                        ?.country?.logo && (
                                                        <Avatar
                                                            size={40}
                                                            src={`/${directionCros.from_city.country.logo}`}
                                                            style={{
                                                                border: `2px solid white`,
                                                            }}
                                                        />
                                                    )}
                                                    {directionCros.to_city
                                                        ?.country?.logo && (
                                                        <Avatar
                                                            size={40}
                                                            src={`/${directionCros.to_city.country.logo}`}
                                                            style={{
                                                                marginLeft: -18,
                                                                border: `2px solid white`,
                                                            }}
                                                        />
                                                    )}
                                                </>
                                            }
                                            onClick={() => {
                                                navigate(
                                                    `/borderCrossing/info/${directionCros.id}`,
                                                    {
                                                        state: {
                                                            directionCrossing:
                                                                directionCrossings[
                                                                    index
                                                                ],
                                                            direction:
                                                                direction,
                                                        },
                                                    },
                                                );

                                                const data = {
                                                    user_id: userId,
                                                    platform: platform,
                                                    action_type: `Перешел на страницу погран направления ${directionCros.id}`,
                                                };
                                                UserActionService.saveAction(
                                                    data,
                                                );
                                            }}
                                        >
                                            <Caption
                                                weight="1"
                                                style={{ fontSize: "14px" }}
                                            >
                                                {(directionCros.from_city
                                                    ?.name || "") +
                                                    " - " +
                                                    (directionCros.to_city
                                                        ?.name || "")}
                                            </Caption>
                                        </SimpleCell>
                                    ),
                                )
                            )}
                        </Group>

                        <Group
                            header={
                                <Title level="3" style={{ padding: "12px 0" }}>
                                    Информация
                                </Title>
                            }
                        >
                            {(articles ?? []).map((doc, index) => {
                                let cellProps = {};
                                let cellLabel = "";
                                let avatarSrc = "";

                                if (doc.type_name === "Документ") {
                                    cellLabel = "Документы";
                                    avatarSrc = "/passport.png";
                                    cellProps.subtitle =
                                        "Документы, необходимые для пересечаения границы";
                                } else if (
                                    doc.type_name === "Нормы ввоза и вывоза"
                                ) {
                                    cellLabel = "Нормы ввоза/вывоза";
                                    avatarSrc = "/wine-bottle.png";
                                    cellProps.subtitle =
                                        "Информация о разрешениях и нормах ввоза/вывоза через границу";
                                } else if (doc.type_name === "Частые вопросы") {
                                    cellLabel = "Частые вопросы";
                                    avatarSrc = "/question-mark.png";
                                } else {
                                    cellLabel = "УТД";
                                    avatarSrc = "/bindle.png";
                                    cellProps.subtitle =
                                        "Пересечение границы по Упрощенному Транзитному Документу";
                                }

                                return (
                                    <SimpleCell
                                        before={
                                            avatarSrc ? (
                                                <Avatar
                                                    size={40}
                                                    src={avatarSrc}
                                                />
                                            ) : null
                                        }
                                        onClick={() => {
                                            navigate(
                                                `/articles/${doc.id}/show`,
                                                {
                                                    state: {
                                                        direction: direction,
                                                        path: "/borderCrossing/",
                                                    },
                                                },
                                            );
                                        }}
                                    >
                                        {cellLabel}
                                    </SimpleCell>
                                );
                            })}
                        </Group>
                    </div>
                </>
            )}
        </Panel>
    );
}
