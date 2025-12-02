import React, { useEffect, useState } from "react";
import {
    AdaptivityProvider,
    AppRoot,
    Button,
    ConfigProvider,
} from "@vkontakte/vkui";
import { BrowserRouter } from "react-router-dom";
import { AppRouting } from "./AppRouting";

import bridge from "@vkontakte/vk-bridge";
import { UserProvider } from "@/abstract/UserContext.jsx";

const GROUP_ID = 231722237;

export const VKProvider = () => {
    const [allowed, setAllowed] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        bridge.send("VKWebAppInit");
        bridge
            .send("VKWebAppAllowMessagesFromGroup", { group_id: GROUP_ID })
            .then((data) => {
                setAllowed(!!data.result);
            })
            .catch(() => {
                setAllowed(false);
            })
            .finally(() => setLoading(false));
    }, []);

    const requestPermission = () => {
        setLoading(true);
        bridge
            .send("VKWebAppAllowMessagesFromGroup", { group_id: GROUP_ID })
            .then((data) => {
                setAllowed(!!data.result);
            })
            .catch(() => {
                setAllowed(false);
            })
            .finally(() => setLoading(false));
    };

    const wrapperStyle = {
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        padding: 32,
        textAlign: "center",
        color: "var(--vkui--color_text_contrast_themed)",
        background: "none",
    };

    if (loading) {
        return <p style={wrapperStyle}>Загрузка...</p>;
    }

    if (!allowed) {
        return (
            <div style={wrapperStyle}>
                <p
                    style={{
                        color: "var(--vkui--color_text_contrast_themed)",
                        marginBottom: "10px",
                    }}
                >
                    Для работы приложения нужно разрешить получение сообщений от
                    сообщества. <br />
                    Без этого продолжение невозможно.
                </p>
                <Button size="l" onClick={requestPermission}>
                    Разрешить доступ
                </Button>
            </div>
        );
    }

    return (
        <ConfigProvider>
            <AdaptivityProvider>
                <AppRoot>
                    <BrowserRouter>
                        <UserProvider>
                            <AppRouting />
                        </UserProvider>
                    </BrowserRouter>
                </AppRoot>
            </AdaptivityProvider>
        </ConfigProvider>
    );
};
