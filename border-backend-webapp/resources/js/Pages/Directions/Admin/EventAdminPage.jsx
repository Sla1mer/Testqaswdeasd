import React, { useState, useEffect } from "react";
import {
    Panel,
    PanelHeader,
    Button,
    Group,
    Header,
    Cell,
    Text,
    Div,
    Spacing,
    Alert,
    Snackbar,
} from "@vkontakte/vkui";
import EventService from "@/API/EventService.js";
import { Icon20DeleteOutline } from "@vkontakte/icons";

export default function EventAdminPage() {
    const [events, setEvents] = useState([]);
    const [deleting, setDeleting] = useState(null);
    const [alert, setAlert] = useState(null);
    const [snackbar, setSnackbar] = useState(null);
    const [loading, setLoading] = useState(true);

    // Загрузка событий
    useEffect(() => {
        setLoading(true);
        EventService.getAllAdmin()
            .then((r) => {
                if (!(r instanceof Error)) setEvents(r);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    // Показываем Alert при попытке удалить
    const confirmDelete = (eventId) => {
        setAlert(
            <Alert
                actions={[
                    {
                        title: "Отмена",
                        autoclose: true,
                        mode: "cancel",
                    },
                    {
                        title: "Удалить",
                        autoclose: true,
                        mode: "destructive",
                        action: () => handleDelete(eventId),
                    },
                ]}
                actionsLayout="horizontal"
                onClose={() => setAlert(null)}
                header="Подтвердите действие"
                text="Вы уверены, что хотите удалить событие?"
            />,
        );
    };

    // Собственно удаление через сервис
    const handleDelete = (id) => {
        setDeleting(id);
        EventService.delete(id)
            .then(() => {
                setEvents((prevEvents) =>
                    prevEvents.filter((event) => event.id !== id),
                );
                setSnackbar(
                    <Snackbar
                        onClose={() => setSnackbar(null)}
                        layout="vertical"
                    >
                        Событие удалено
                    </Snackbar>,
                );
                setDeleting(null);
            })
            .catch(() => {
                setSnackbar(
                    <Snackbar
                        onClose={() => setSnackbar(null)}
                        layout="vertical"
                        mode="error"
                    >
                        Ошибка при удалении события
                    </Snackbar>,
                );
                setDeleting(null);
            });
    };

    // Расшифровка направления, категории, транспорта
    const getEventTitle = (event) => {
        let firstString = "";
        if (event.border_crossing_id === 7) firstString += "Мамоново ";
        else if (event.border_crossing_id === 8)
            firstString += "Багратионовск ";
        else if (event.border_crossing_id === 3) firstString += "Чернышевское ";
        else if (event.border_crossing_id === 5) firstString += "Каменный Лог ";
        else if (event.border_crossing_id === 6) firstString += "Бенякони ";
        else if (event.border_crossing_id === 9) firstString += "Брест ";
        else if (event.border_crossing_id === 10)
            firstString += "Верхний Ларс ";

        if (event.category === "cat_time_queue") firstString += "🏁";
        else firstString += "🛂";

        if (event.transport === "car") firstString += "🚗";
        else if (event.transport === "bus") firstString += "🚌";
        return firstString;
    };

    return (
        <Panel>
            {snackbar}
            {alert}
            <Group header={<Header mode="primary">Список событий</Header>}>
                <Div>
                    {loading ? (
                        <Text>Загрузка...</Text>
                    ) : events.length > 0 ? (
                        events.map((event) => (
                            <Div
                                key={event.id}
                                style={{
                                    borderBottom: "1px solid #f3f3f3",
                                    paddingBottom: 14,
                                    marginBottom: 8,
                                }}
                            >
                                <Text weight="1">
                                    {getEventTitle(event)}{" "}
                                    {event.formatted_datetime}
                                </Text>
                                <Spacing size={4} />
                                <Text>{event.text_final}</Text>
                                <Spacing size={10} />
                                <Button
                                    before={<Icon20DeleteOutline />}
                                    mode="destructive"
                                    appearance="negative"
                                    size="s"
                                    loading={deleting === event.id}
                                    onClick={() => confirmDelete(event.id)}
                                >
                                    Удалить
                                </Button>
                            </Div>
                        ))
                    ) : (
                        <Text weight="1">Нет данных</Text>
                    )}
                </Div>
            </Group>
        </Panel>
    );
}
