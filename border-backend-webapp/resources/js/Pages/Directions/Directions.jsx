import "./styles.css";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Avatar,
    Button,
    Cell,
    Flex,
    Group,
    Panel,
    PanelHeader,
    Placeholder,
    Spinner,
    Text,
    useColorScheme,
} from "@vkontakte/vkui";
import DirectionService from "@/API/DirectionService.js";
import UserActionService from "@/API/UserActionService.js";
import LogService from "@/API/LogService.js";
// import { DirectionCard } from "@/Pages/Directions/Components/card.jsx";
// import { ServerURL } from "@/API/ServerConst.js";
// import AdminPage from "@/Pages/Directions/Admin/AdminPage.jsx";
import { useUser } from "@/abstract/UserContext.jsx";

const ADMIN_IDS = [747551551, 241666959, 239656789, 4283177];

export default function Directions() {
    const { userId, firstname, platform, loading } = useUser();

    const [directions, setDirections] = useState([]);
    const [loadingDirection, setLoadingDirection] = useState(true);
    const navigate = useNavigate();
    //
    useEffect(() => {
        if (loading) return;

        DirectionService.getAll()
            .then((r) => {
                if (!(r instanceof Error)) {
                    setDirections(r);

                    UserActionService.saveAction({
                        user_id: userId,
                        platform: platform,
                        action_type: "Перешел на страницу Направлений",
                    });
                }
                setLoadingDirection(false);
            })
            .catch(() => setLoadingDirection(false));

        // VK Mini Apps: вместо window.Sonar.show показывай рекламу через админский блок или другой компонент
        // window.Sonar.show({ adUnit: 'banner' }); — это sdk-телеги, удаляем
    }, [userId, loading, platform]);

    const goTo = (path, action) => {
        LogService.sendLog(action);
        UserActionService.saveAction({
            user_id: userId,
            platform: platform,
            action_type: action,
        });
        navigate(path);
    };

    const colorScheme = useColorScheme();

    return (
        <Panel>
            {platform === "vk" && (
                <div className={"safe-area-header"}>
                    <PanelHeader>Очереди на границах</PanelHeader>
                </div>
            )}

            <img
                src={
                    colorScheme === "light"
                        ? "/images/bordermain.png"
                        : "/images/bordermain-dark.png"
                }
                alt="Главное"
                className="header-image-direction "
                style={{
                    margin: "0 0",
                    display: "block",
                    maxWidth: "100%",
                }}
            />

            <div className={"container"}>
                <Group header={<Text weight="2">Направления</Text>}>
                    {loadingDirection ? (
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
                    ) : directions.length ? (
                        directions.map((direction) => (
                            <Cell
                                style={{ marginTop: "10px" }}
                                key={direction.id}
                                before={
                                    <Avatar size={48} src={direction.logo} />
                                }
                                subtitle="Информация, камеры, правила и др."
                                onClick={() =>
                                    navigate(
                                        `/borderCrossing/${direction.id}`,
                                        { state: { direction } },
                                    )
                                }
                            >
                                {direction.name}
                            </Cell>
                        ))
                    ) : (
                        <Placeholder>Направлений не найдено</Placeholder>
                    )}
                </Group>
                <Group
                    header={
                        <Text weight="2" style={{ marginTop: "5px" }}>
                            Полезная информация
                        </Text>
                    }
                >
                    <Cell
                        style={{ marginTop: "10px" }}
                        before={
                            <Avatar
                                size={48}
                                src="/images/money-exchange.png"
                            />
                        }
                        subtitle="Актуальные курсы"
                        onClick={() =>
                            goTo(
                                "/currency",
                                'Перешел на страницу с "Курсами Валют"',
                            )
                        }
                    >
                        Курсы валют
                    </Cell>

                    {/*{ADMIN_IDS.includes(Number(userId)) && (*/}
                    {/*    <Cell*/}
                    {/*        style={{ marginTop: "10px" }}*/}
                    {/*        before={*/}
                    {/*            <Avatar*/}
                    {/*                size={48}*/}
                    {/*                src="/images/predictive.png"*/}
                    {/*            />*/}
                    {/*        }*/}
                    {/*        onClick={() => goTo("/predict", ".")}*/}
                    {/*    >*/}
                    {/*        Прогноз прохождения*/}
                    {/*    </Cell>*/}
                    {/*)}*/}

                    <Cell
                        style={{ marginTop: "10px" }}
                        before={
                            <Avatar size={48} src="/images/predictive.png" />
                        }
                        onClick={() => goTo("/predict", ".")}
                    >
                        Прогноз прохождения
                    </Cell>

                    {/*ИИ-помощник*/}
                    {/*<Cell*/}
                    {/*    before={<Avatar size={48} src="/images/chat.jpg" />}*/}
                    {/*    subtitle="AI-помощник"*/}
                    {/*    onClick={() => navigate("/aiHelper")}*/}
                    {/*>*/}
                    {/*    Задать вопрос*/}
                    {/*</Cell>*/}
                </Group>

                <Group>
                    {ADMIN_IDS.includes(Number(userId)) && (
                        <Button
                            mode="primary"
                            size="m"
                            stretched
                            style={{ marginBottom: "12px" }}
                            onClick={() => navigate("/adminPage")}
                        >
                            Админ панель
                        </Button>
                    )}
                    <Button
                        mode="secondary"
                        size="m"
                        stretched
                        style={{ marginBottom: "12px" }}
                        onClick={() =>
                            goTo(
                                "/aboutProject",
                                'Перешел на страницу "О проекте"',
                            )
                        }
                    >
                        О проекте
                    </Button>
                    {platform === "telegram" && (
                        <Button
                            mode="secondary"
                            size="m"
                            stretched
                            onClick={() =>
                                goTo(
                                    "/shareApp",
                                    'Перешел на страницу "Поделиться приложением"',
                                )
                            }
                        >
                            Поделиться приложением
                        </Button>
                    )}
                </Group>
            </div>
        </Panel>
    );
}
