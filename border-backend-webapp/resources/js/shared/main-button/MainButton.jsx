import React, { useEffect } from "react";
import { Button } from "@vkontakte/vkui";
import style from "./mainbutton-style.module.css";

const MainButton = ({ onClick, content }) => {
    useEffect(() => {}, []);

    const [isIOSMac, setIsIOSMac] = React.useState(false);

    useEffect(() => {
        const isIOSMac =
            /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) ||
            /mac|ios/.test(navigator.platform);
        if (isIOSMac) setIsIOSMac(isIOSMac);
    }, []);

    return (
        <div
            className={`safe-area-header ${style.mainButton} ${isIOSMac ? style.iosMacos : ""}`}
        >
            <Button size="l" stretched onClick={onClick}>
                {content}
            </Button>
        </div>
    );
};

export default MainButton;
