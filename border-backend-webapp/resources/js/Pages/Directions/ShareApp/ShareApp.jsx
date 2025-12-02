import React, { useState } from "react";
import {
    Panel,
    PanelHeader,
    PanelHeaderBack,
    Text,
    Button,
    Snackbar,
} from "@vkontakte/vkui";
import { useNavigate } from "react-router-dom";
import { usePlatformBackButton } from "@/hooks/usePlatformBackButton.js";
import { useUser } from "@/abstract/UserContext.jsx";
import { PanelAbstract } from "@/shared/panel/panel.jsx";

export default function ShareApp() {
    const navigate = useNavigate();

    const [snackbar, setSnackbar] = useState(null);

    const handleCopy = async (url) => {
        try {
            await navigator.clipboard.writeText(url);
            setSnackbar(
                <Snackbar onClose={() => setSnackbar(null)} layout="vertical">
                    Ссылка скопирована!
                </Snackbar>,
            );
        } catch {
            setSnackbar(
                <Snackbar
                    onClose={() => setSnackbar(null)}
                    layout="vertical"
                    mode="error"
                >
                    Не удалось скопировать ссылку
                </Snackbar>,
            );
        }
    };

    return (
        <Panel>
            {snackbar}

            <PanelAbstract
                onClick={() => {
                    navigate(`/`);
                }}
                path={`/`}
            >
                Поделиться приложением
            </PanelAbstract>

            <div style={{ textAlign: "center", marginTop: "15%" }}>
                <img
                    style={{ width: "95%", marginBottom: "5%" }}
                    src="/images/bordersqr.png"
                    alt={"QR"}
                />
                <Text style={{ marginBottom: "5%" }}>
                    Отсканируйте QR-код для перехода в приложение
                </Text>
                <div
                    style={{ marginBottom: "2%" }}
                    onClick={() =>
                        handleCopy("https://t.me/bordercrossingsbot/app")
                    }
                >
                    <Button mode="filled" size="s">
                        Копировать ссылку
                    </Button>
                </div>
                <Text>Скопируйте ссылку и отправьте ее</Text>
            </div>
        </Panel>
    );
}
