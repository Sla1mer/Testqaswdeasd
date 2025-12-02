import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import createPlatformService from "@/abstract/PlatformService.js";
import { useBackButton } from "@tma.js/sdk-react";

export function usePlatformBackButton(target = "/", state = undefined) {
    const navigate = useNavigate();
    let platform;
    try {
        platform = createPlatformService().getPlatformName();
    } catch (e) {
        platform = null;
    }

    const backButton = platform === "telegram" ? useBackButton() : null;

    const stateRef = useRef(state);
    stateRef.current = state;

    useEffect(() => {
        if (platform === "telegram" && backButton) {
            backButton.show();
            const handler = () => {
                if (stateRef.current !== undefined) {
                    navigate(target, stateRef.current);
                } else {
                    navigate(target);
                }
                backButton.hide();
            };
            backButton.on("click", handler);
            return () => backButton.off("click", handler);
        }
    }, [platform, backButton, navigate, target]);
}
