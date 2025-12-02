import React from "react";
import { Button, Text } from "@telegram-apps/telegram-ui";
import "./webappstyle.css";
import { YMInitializer } from "react-yandex-metrika";

export const WebNotSupported = () => {
    const openUrlInNewTab = (url) => {
        if (url) {
            // Убедимся, что ссылка начинается с "http://" или "https://", если нет - добавим "https://"
            const fullUrl = url.startsWith("http") ? url : `https://${url}`;
            window.open(fullUrl, "_blank", "noopener,noreferrer");
        }
    };

    const openUrlInSameTab = (url) => {
        if (url) {
            // Убедимся, что ссылка начинается с "http://" или "https://", если нет - добавим "https://"
            const fullUrl = url.startsWith("http") ? url : `https://${url}`;
            window.location.href = fullUrl;
        }
    };

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                margin: "0 auto",
                padding: "20px",
                maxWidth: "650px",
            }}
        >
            <YMInitializer accounts={[97033131]} />

            <img
                src="/images/ogmain.png"
                alt={"Очереди на границе онлайн в Телеграм"}
                title="Очереди на границе онлайн в Телеграм"
            />

            <div>
                <h1 style={{ marginTop: "20px", textAlign: "center" }}>
                    Смотрите очереди на границе онлайн в Телеграм
                </h1>

                <br />

                <p>
                    Приложение поможет узнать о ситуации на границах Польши /
                    Литвы / Беларуси
                </p>

                <br />

                <h2>В приложении есть иноформация про:</h2>

                <ul style={{ listStylePosition: "inside" }}>
                    <li>
                        Погранпереходы: Мамоново-Гжехотки,
                        Багратионовск-Безледы, Брест-Тересполь, Каменный
                        Лог-Мядининкай, Бенякони-Шальчининкай, Советск-Панемуне,
                        Чернышевское-Кибартай
                    </li>
                    <li>Документы для пересечения границ</li>
                    <li>Частые вопросы</li>
                    <li>Нормы ввоза/вывоза</li>
                    <li>УТД Упрощенный транзитный документ</li>
                    <li>
                        Увидеть очередь на камерах и прогноз прохождения границы
                    </li>
                </ul>

                <br />

                <div style={{ marginTop: "20px", textAlign: "center" }}>
                    <Text style={{ fontWeight: "bold" }}>
                        Откройте приложение в мессенджере Telegram или
                        отсканируйте QR-код
                    </Text>
                </div>
            </div>

            <button
                className={"btn-open"}
                style={{
                    margin: "25px 0 15px",
                    padding: "2% 30%",
                    color: "white",
                    backgroundColor: "#2990ff",
                    border: "none",
                    borderRadius: "8px",
                }}
                onClick={() =>
                    openUrlInNewTab("https://t.me/bordercrossingsbot?profile")
                }
            >
                Открыть приложение в Telegram
            </button>

            <button
                className={"btn-open"}
                style={{
                    padding: "2% 31%",
                    color: "white",
                    backgroundColor: "#2990ff",
                    border: "none",
                    borderRadius: "8px",
                }}
                onClick={() =>
                    openUrlInSameTab(
                        "https://granica.conversationlab.ru/policy.pdf",
                    )
                }
            >
                Пользовтельское соглашение
            </button>

            <img
                style={{ width: "100%", marginTop: "5%" }}
                src="/images/bordersqr.png"
                alt="QR-код приложения очереди на границе онлайн в Телеграм"
                title="QR-код приложения очереди на границе онлайн в Телеграм"
            />

            <footer style={{ textAlign: "center" }}>
                <p>
                    Разработчик:{" "}
                    <a target="_blank" href="https://conversationlab.ru">
                        Conversation Lab
                    </a>
                </p>
                <p style={{ margin: "10px" }}>
                    Email:{" "}
                    <a href="mailto:info@conversationlab.ru">
                        info@conversationlab.ru
                    </a>
                </p>
            </footer>
        </div>
    );
};
