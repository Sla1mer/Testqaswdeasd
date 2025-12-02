import React from "react";
import { PanelAbstract } from "@/shared/panel/panel.jsx";
import { Button, Div, Group, Panel, Spacing, Title } from "@vkontakte/vkui";
import { useLocation, useNavigate } from "react-router-dom";
import { Icon28ShareOutline } from "@vkontakte/icons";
import { useUser } from "@/abstract/UserContext.jsx";
import UserActionService from "@/API/UserActionService.js";
import ReportService from "@/API/ReportService.js";

function PredictResultPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { resultData, formData } = location.state || {};

    const handleBack = () => {
        navigate(`/predict`);
    };

    const { userId, firstname, platform, loading } = useUser();

    const BOT_URL = "https://t.me/bordercrossingsbot?profile";

    const getDayOfWeek = (dateString) => {
        const date = new Date(dateString);
        const days = [
            "воскресенье",
            "понедельник",
            "вторник",
            "среду",
            "четверг",
            "пятницу",
            "субботу",
        ];
        return days[date.getDay()];
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const months = [
            "января",
            "февраля",
            "марта",
            "апреля",
            "мая",
            "июня",
            "июля",
            "августа",
            "сентября",
            "октября",
            "ноября",
            "декабря",
        ];
        return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    };

    const getTransportName = (transportId) => {
        return transportId === 2 ? "автомобиле" : "автобусе";
    };

    const getTransportNameNominative = (transportId) => {
        return transportId === 2 ? "Автомобиль" : "Автобус";
    };

    const getDayOfWeekNominative = (dateString) => {
        const date = new Date(dateString);
        const days = [
            "Воскресенье",
            "Понедельник",
            "Вторник",
            "Среда",
            "Четверг",
            "Пятница",
            "Суббота",
        ];
        return days[date.getDay()];
    };

    const generateShareText = () => {
        let shareText = `🚗 Прогноз прохождения пограничного перехода\n\n`;
        shareText += `📍 Пункт пропуска: ${formData.crossingName}\n`;
        shareText += `🚙 Транспорт: ${getTransportNameNominative(formData.transport)}\n`;
        shareText += `🗺️ Направление: из ${formData.fromCountry} в ${formData.toCountry}\n`;
        shareText += `📅 Дата: ${getDayOfWeekNominative(formData.date)}, ${formatDate(formData.date)}\n\n`;

        shareText += `⏱️ Прогнозируемое время ожидания:\n⌛ от ${resultData.wait_time_start} до ${resultData.wait_time_end}\n\n`;

        shareText += `✅ Рекомендуемое время прибытия:\n🕐 ${resultData.recommended_period}\n`;

        if (resultData.historical_data) {
            shareText += `\n📊 Среднее время прохождения год назад:\n📈 ${resultData.historical_data}\n`;
        }

        shareText += `\n⚠️ Важно учитывать возможные отклонения, вызванные праздничными днями, школьными каникулами и непредвиденными ситуациями на границе.\n\n`;

        if (platform === "telegram")
            shareText += `🤖 Проверьте прогноз в боте: ${BOT_URL}`;
        else
            shareText += `🤖 Проверьте прогноз в боте: https://vk.com/app53867218`;

        return shareText;
    };

    // Отправляем текст на сервер, бот отправит его пользователю
    const shareMessage = async () => {
        try {
            const shareText = generateShareText();

            ReportService.sendMessage({ message: shareText }).then((r) => {
                if (!(r instanceof Error)) {
                    if (window.Telegram && window.Telegram.WebApp) {
                        window.Telegram.WebApp.showAlert(
                            "Прогноз отправлен в чат-бот. Не забудьте включить уведомления для получения сообщения.",
                        );
                    } else {
                        alert(
                            "Прогноз отправлен в чат-бот. Не забудьте включить уведомления для получения сообщения.",
                        );
                    }
                }
            });
        } catch (error) {
            console.error("Error:", error);
            alert("Ошибка при отправке сообщения");
        }
    };

    if (!resultData || !formData) {
        return (
            <Panel>
                <PanelAbstract
                    onClick={handleBack}
                    state={{}}
                    path={`/predict`}
                >
                    Результат прогноза
                </PanelAbstract>
                <Group>
                    <Div>Нет данных для отображения</Div>
                </Group>
            </Panel>
        );
    } else {
        UserActionService.saveAction({
            user_id: userId,
            platform: platform,
            action_type: "Получил прогноз через AI",
        });
    }

    return (
        <Panel>
            <PanelAbstract onClick={handleBack} state={{}} path={`/`}>
                Результат прогноза
            </PanelAbstract>

            <Group
                header={
                    <Title
                        level="2"
                        style={{ padding: "12px 10%", textAlign: "center" }}
                    >
                        Прогноз прохождения пограничного перехода
                    </Title>
                }
            >
                <Div>
                    <p style={{ fontSize: "16px", lineHeight: "1.5" }}>
                        Прогноз прохождения пункта пропуска{" "}
                        <strong>{formData.crossingName}</strong> на{" "}
                        {getTransportName(formData.transport)} из{" "}
                        <strong>{formData.fromCountry}</strong> в{" "}
                        <strong>{formData.toCountry}</strong> в{" "}
                        {getDayOfWeek(formData.date)}{" "}
                        {formatDate(formData.date)} года:
                    </p>

                    <Spacing size={16} />

                    <p style={{ fontSize: "18px", fontWeight: "bold" }}>
                        от {resultData.wait_time_start} до{" "}
                        {resultData.wait_time_end}
                    </p>

                    <Spacing size={16} />

                    <p style={{ fontSize: "16px" }}>
                        Рекомендуемое время прибытия в пункт пропуска:{" "}
                        <strong>{resultData.recommended_period}</strong>
                    </p>

                    {resultData.historical_data && (
                        <>
                            <Spacing size={16} />
                            <p style={{ fontSize: "16px" }}>
                                Среднее время прохождения пункта пропуска год
                                назад:{" "}
                                <strong>{resultData.historical_data}</strong>
                            </p>
                        </>
                    )}

                    <Spacing size={24} />

                    <div
                        style={{
                            padding: "12px",
                            borderRadius: "8px",
                            border: "1px solid gray",
                        }}
                    >
                        <p style={{ fontSize: "14px", margin: 0 }}>
                            ❗ Важно учитывать возможные отклонения, вызванные
                            праздничными днями, школьными каникулами и
                            непредвиденными ситуациями на границе
                        </p>
                    </div>

                    <Spacing size={24} />

                    {platform === "telegram" ? (
                        <Button
                            size="l"
                            stretched
                            mode="secondary"
                            onClick={shareMessage}
                        >
                            Поделиться в Telegram
                        </Button>
                    ) : (
                        <Button
                            size="l"
                            stretched
                            mode="secondary"
                            before={<Icon28ShareOutline />}
                            onClick={shareMessage}
                        >
                            Поделиться в VK
                        </Button>
                    )}

                    <Button
                        size="l"
                        stretched
                        mode="primary"
                        style={{ marginTop: 16 }}
                        onClick={() => navigate("/predict")}
                    >
                        Новый прогноз
                    </Button>
                </Div>
            </Group>
        </Panel>
    );
}

export default PredictResultPage;
