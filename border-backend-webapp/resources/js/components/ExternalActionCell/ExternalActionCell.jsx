import React from "react";
import { SimpleCell } from "@vkontakte/vkui";
import styles from "./style.module.css";
import { Icon28ChevronRightOutline } from "@vkontakte/icons";

/**
 * Универсальный компонент "ссылка-ячейка".
 *
 * @param {String} url - Ссылка
 * @param {String} text - Текст
 * @param {JSX.Element} before - Иконка/аватар
 * @param {String} platform - "vk" если внутри VK Mini App
 * @param {String} className - кастомный CSS-класс
 * @param {Object} after - кастомный CSS-класс
 * @param {Object} style - стиль
 */
export function ExternalActionCell({
    url,
    text,
    before,
    platform,
    className,
    after,
    style = {},
}) {
    const afterContent =
        after !== undefined ? after : <Icon28ChevronRightOutline />;

    if (platform === "vk") {
        // Для VK — обычная ссылка, но стилизуем как SimpleCell
        return (
            <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.cellLink} ${className || ""}`}
                style={style}
            >
                <>
                    {before && (
                        <span className={styles.cellIcon}>{before}</span>
                    )}
                    <span className={styles.cellText}>{text}</span>
                </>
                <span className={styles.cellAfter}>{afterContent}</span>
            </a>
        );
    }

    // Для телеги — используем SimpleCell
    return (
        <SimpleCell
            className={`${styles.cellLink} ${className || ""}`}
            before={before}
            onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
            style={style}
            href={url} // на всякий случай
            target="_blank"
            rel="noopener noreferrer"
            Component="div" // чтобы не был `<a>` внутри телеги
        >
            {text}
        </SimpleCell>
    );
}
