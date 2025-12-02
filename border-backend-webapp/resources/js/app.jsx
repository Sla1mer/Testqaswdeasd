import "./bootstrap";
import "./Pages/styles.css";

import React, { useEffect, useState, Suspense } from "react";
import ReactDOM from "react-dom/client";
import { TGProvider } from "@/Pages/TGProvider.jsx";
import { isInTelegram } from "../constants.js";
import { WebNotSupported } from "../WebNotSupported.jsx";
import PolicyComponent from "../Policy/PolicyComponent.jsx";
import createPlatformService from "@/abstract/PlatformService.js";
import { VKProvider } from "@/Pages/VKProvider.jsx";
import "@vkontakte/vkui/dist/vkui.css";

const AppWrapper = () => {
    if (
        window.location.search.includes("vk_user_id") &&
        window.location.search.includes("sign")
    ) {
        localStorage.setItem("vk_launch_params", window.location.search);
    }

    const path = window.location.pathname;
    // Создаем сервис один раз на старте
    let platformService;
    try {
        platformService = createPlatformService();
    } catch (e) {
        platformService = null; // Неизвестная платформа
    }

    if (path === "/policy") {
        return <PolicyComponent />;
    }

    if (!platformService) {
        return <WebNotSupported />;
    }

    const platform = platformService.getPlatformName();

    if (platform === "vk") {
        return <VKProvider />;
    }
    if (platform === "telegram") {
        return <TGProvider />;
    }

    return <WebNotSupported />;
};

ReactDOM.createRoot(document.getElementById("app")).render(<AppWrapper />);
