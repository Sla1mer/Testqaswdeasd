import React from "react";
import { Button } from "@vkontakte/vkui";
import styles from "./style.module.css";

/**
 * Универсальный компонент "ссылка или кнопка" для внешней ссылки.
 *
 * @param {String} url - Ссылка
 * @param {String} text - Текст
 * @param {JSX.Element} before - Иконка/аватар
 * @param {String} platform - "vk" если внутри VK Mini App
 * @param {String} className - Класс для стилизации
 * @param {String} size, mode - пропсы для Button
 */
export function ExternalActionButton({
    url,
    text,
    before,
    platform,
    className,
    size = "s",
    mode = "filled",
    style = {},
}) {
    if (platform === "vk") {
        return (
            <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.aboutProjectButton}
                style={style}
            >
                {before}
                <span>{text}</span>
            </a>
        );
    }

    return (
        <Button
            onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
            before={before}
            size={size}
            mode={mode}
            stretched
            className={className}
            style={style}
        >
            {text}
        </Button>
    );
}
