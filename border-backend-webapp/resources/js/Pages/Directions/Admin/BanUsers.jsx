import React, { useEffect, useState } from "react";
import {
    Button,
    Cell,
    Div,
    Group,
    Header,
    Panel,
    Snackbar,
    Text,
} from "@vkontakte/vkui";
import BanUsersService from "@/API/BanUsersService.js";

export default function BanUsers() {
    const [banUsers, setBanUsers] = useState([]);
    const [snackbar, setSnackbar] = useState(null);

    // Загрузка
    useEffect(() => {
        BanUsersService.getBanUsers()
            .then((r) => {
                if (!(r instanceof Error)) setBanUsers(r);
            })
            .catch(() => {});
    }, []);

    // Разблокировка отчета
    const handleUnban = (banUser, action, label) => {
        const data = { user_platform_id: banUser.user_platform_id, action };
        BanUsersService.removeBanUser(data)
            .then((r) => {
                if (r.data && r.data.success) {
                    setBanUsers((users) =>
                        users.map((user) =>
                            user.user_platform_id === banUser.user_platform_id
                                ? { ...user, [action]: false }
                                : user,
                        ),
                    );
                    setSnackbar(
                        <Snackbar onClose={() => setSnackbar(null)}>
                            {label}
                        </Snackbar>,
                    );
                }
            })
            .catch(() => {});
    };

    return (
        <Panel>
            {snackbar}
            <Group header={<Header mode="primary">Список</Header>}>
                {banUsers.length === 0 && (
                    <Div>
                        <Text>Нет заблокированных пользователей</Text>
                    </Div>
                )}
                {banUsers.map((banUser, index) => (
                    <Div
                        key={banUser.user_platform_id || index}
                        style={{ paddingBottom: 12 }}
                    >
                        <Cell
                            subtitle={
                                "Отчеты КПП: " +
                                (banUser.create_report
                                    ? "заблокированы"
                                    : "разблокированы")
                            }
                            description={
                                "Отчеты о кол-ве авто: " +
                                (banUser.create_queue
                                    ? "заблокированы"
                                    : "разблокированы")
                            }
                        >
                            {banUser.firstname}
                        </Cell>
                        {banUser.create_queue && (
                            <Button
                                size="s"
                                mode="secondary"
                                style={{ marginBottom: 10, marginRight: 8 }}
                                onClick={() =>
                                    handleUnban(
                                        banUser,
                                        "create_queue",
                                        "Отчет о кол-ве авто разблокирован",
                                    )
                                }
                            >
                                Разблокировать отчеты о кол-ве авто
                            </Button>
                        )}
                        {banUser.create_report && (
                            <Button
                                size="s"
                                mode="secondary"
                                onClick={() =>
                                    handleUnban(
                                        banUser,
                                        "create_report",
                                        "Отчет КПП разблокирован",
                                    )
                                }
                            >
                                Разблокировать отчеты КПП
                            </Button>
                        )}
                    </Div>
                ))}
            </Group>
        </Panel>
    );
}
