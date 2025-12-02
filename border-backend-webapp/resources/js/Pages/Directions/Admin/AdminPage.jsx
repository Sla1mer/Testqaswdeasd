import React, { useEffect, useState } from "react";
import {
    Button,
    Div,
    FormItem,
    Group,
    Header,
    Input,
    Panel,
    Switch,
    Text,
} from "@vkontakte/vkui";
import { useNavigate } from "react-router-dom";
import UserActionService from "@/API/UserActionService.js";
import MainButton from "@/shared/main-button/MainButton.jsx";
import styles from "./style.module.css";

export default function AdminPage() {
    const navigate = useNavigate();
    const [usersId, setUsersId] = useState([]);

    useEffect(() => {
        UserActionService.getUsersByAction().then((r) => {
            if (!(r instanceof Error)) {
                setUsersId(r);
            }
        });
    }, []);

    const switchNames = [
        "Чернышевское",
        "Советск",
        "Каменный Лог",
        "Бенякони",
        "Мамоново II",
        "Багратионовск",
        "Брест",
        "Курсы валют",
        "Главная",
        "Литва",
        "Польша",
        "TEST",
        "Грузия",
    ];
    const actionMessages = [
        [
            "Перешел на страницу погран направления 3",
            "Просмотрел статистику по погран-переходу 3",
            "Просмотрел прогноз по погран-переходу 3",
            "Перешел на страницу со всеми отчетами погран-перехода 3",
        ],
        [
            "Перешел на страницу погран направления 4",
            "Просмотрел статистику по погран-переходу 4",
            "Просмотрел прогноз по погран-переходу 4",
            "Перешел на страницу со всеми отчетами погран-перехода 4",
        ],
        [
            "Перешел на страницу погран направления 5",
            "Просмотрел статистику по погран-переходу 5",
            "Просмотрел прогноз по погран-переходу 5",
            "Перешел на страницу со всеми отчетами погран-перехода 5",
        ],
        [
            "Перешел на страницу погран направления 6",
            "Просмотрел статистику по погран-переходу 6",
            "Просмотрел прогноз по погран-переходу 6",
            "Перешел на страницу со всеми отчетами погран-перехода 6",
        ],
        [
            "Перешел на страницу погран направления 7",
            "Просмотрел статистику по погран-переходу 7",
            "Просмотрел прогноз по погран-переходу 7",
            "Перешел на страницу со всеми отчетами погран-перехода 7",
        ],
        [
            "Перешел на страницу погран направления 8",
            "Просмотрел статистику по погран-переходу 8",
            "Просмотрел прогноз по погран-переходу 8",
            "Перешел на страницу со всеми отчетами погран-перехода 8",
        ],
        [
            "Перешел на страницу погран направления 9",
            "Просмотрел статистику по погран-переходу 9",
            "Просмотрел прогноз по погран-переходу 9",
            "Перешел на страницу со всеми отчетами погран-перехода 9",
        ],
        'Перешел на страницу с "Курсами Валют"',
        "Перешел на страницу Направлений",
        "Перешел на страницу Направления 1",
        "Перешел на страницу Направления 2",
        "TEST",
        "Перешел на страницу Направления 3",
    ];

    const [switches, setSwitches] = useState(
        Array(actionMessages.length).fill(true),
    );
    const [activeActions, setActiveActions] = useState(actionMessages.flat());
    const [inactiveActions, setInactiveActions] = useState([]);
    const [dateStart, setDateStart] = useState("");
    const [dateEnd, setDateEnd] = useState("");
    const [platform, setPlatform] = useState("telegram");
    const [platformChecked, setPlatformChecked] = useState(false);

    const handleSwitchChange = (index) => {
        const updatedSwitches = [...switches];
        updatedSwitches[index] = !updatedSwitches[index];
        setSwitches(updatedSwitches);

        const currentAction = actionMessages[index];
        const actionsToUpdate = Array.isArray(currentAction)
            ? currentAction
            : [currentAction];

        if (updatedSwitches[index]) {
            setActiveActions((prev) => [...prev, ...actionsToUpdate]);
            setInactiveActions((prev) =>
                prev.filter((msg) => !actionsToUpdate.includes(msg)),
            );
        } else {
            setInactiveActions((prev) => [...prev, ...actionsToUpdate]);
            setActiveActions((prev) =>
                prev.filter((msg) => !actionsToUpdate.includes(msg)),
            );
        }
    };

    const handleSwitchPlatformChange = (e) => {
        const checked = e.target.checked;
        setPlatformChecked(checked);
        setPlatform(checked ? "vk" : "telegram");
    };

    const handleApply = () => {
        const data = {
            include_actions: activeActions,
            exclude_actions: inactiveActions,
            start_date: dateStart,
            end_date: dateEnd,
            platform: platform,
        };
        UserActionService.getUsersByAction(data).then((r) => {
            if (!(r instanceof Error)) {
                setUsersId(r);
            }
        });
    };

    // Для input type="datetime-local"
    const handleResetStart = () => setDateStart("");
    const handleResetEnd = () => setDateEnd("");

    const handleClickButton = () => {
        navigate(`/sendMessagePage`, {
            state: {
                usersId: { usersId },
                platform: platform,
            },
        });
    };

    return (
        <Panel>
            <Group header={<Header mode="secondary">Выберите действия</Header>}>
                <Div
                    style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 12,
                        justifyContent: "flex-start",
                    }}
                >
                    <div className={styles.switchContainer}>
                        {switches.map((sw, i) => (
                            <FormItem
                                className={styles.switchCell}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    textAlign: "center",
                                    margin: 0,
                                    padding: 0,
                                }}
                            >
                                <Text
                                    weight="3"
                                    style={{
                                        marginBottom: 4,
                                        fontSize: "10px",
                                    }}
                                >
                                    {switchNames[i]}
                                </Text>
                                <Switch
                                    style={{ transform: "scale(0.8)" }}
                                    checked={sw}
                                    onChange={() => {
                                        handleSwitchChange(i);
                                    }}
                                />
                            </FormItem>
                        ))}
                        <FormItem
                            className={styles.switchCell}
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: "center",
                                textAlign: "center",
                                margin: 0,
                                padding: 0,
                            }}
                        >
                            <Text style={{ fontSize: 10 }}>
                                {"Только VK пользователи"}
                            </Text>
                            <Switch
                                style={{ transform: "scale(0.8)" }}
                                checked={platformChecked}
                                onChange={handleSwitchPlatformChange}
                            />
                        </FormItem>
                    </div>
                </Div>
            </Group>

            <Group header={<Header mode="secondary">Параметры даты</Header>}>
                <FormItem top="Начало">
                    <div
                        style={{
                            display: "flex",
                            gap: 8,
                            alignItems: "center",
                        }}
                    >
                        <Input
                            type="datetime-local"
                            value={dateStart}
                            onChange={(e) => setDateStart(e.target.value)}
                            style={{ flex: 1 }}
                            placeholder="Выберите дату и время"
                        />
                        <Button
                            mode="secondary"
                            size="s"
                            onClick={handleResetStart}
                        >
                            Очистить
                        </Button>
                    </div>
                </FormItem>
                <FormItem top="Конец">
                    <div
                        style={{
                            display: "flex",
                            gap: 8,
                            alignItems: "center",
                        }}
                    >
                        <Input
                            type="datetime-local"
                            value={dateEnd}
                            onChange={(e) => setDateEnd(e.target.value)}
                            style={{ flex: 1 }}
                            placeholder="Конец"
                        />
                        <Button
                            mode="secondary"
                            size="s"
                            onClick={handleResetEnd}
                        >
                            Очистить
                        </Button>
                    </div>
                </FormItem>
            </Group>

            <Group>
                <Div style={{ textAlign: "center" }}>
                    <Button size="m" mode="primary" onClick={handleApply}>
                        Применить
                    </Button>
                </Div>
            </Group>

            <Group header={<Header mode="primary">ID пользователей</Header>}>
                <Text>Кол-во пользователей: {usersId.length}</Text>
                <Div
                    style={{ maxHeight: 180, overflow: "auto", paddingTop: 8 }}
                >
                    {usersId.length === 0 && <Text>Нет пользователей</Text>}
                </Div>
            </Group>

            <div style={{ height: 72 }} />

            <MainButton
                onClick={handleClickButton}
                content={"Отправить сообщение"}
            />
        </Panel>
    );
}
