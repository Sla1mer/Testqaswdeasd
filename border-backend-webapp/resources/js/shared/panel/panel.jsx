import { useUser } from "@/abstract/UserContext.jsx";
import { VKPanel } from "@/shared/panel/VKPanel.jsx";
import { TelegramPanel } from "@/shared/panel/TelegramPanel.jsx";

export const PanelAbstract = ({ children, onClick, state, path }) => {
    const { userId, firstname, platform, loading } = useUser();

    if (platform === "telegram")
        return <TelegramPanel state={state} path={path} />;
    return <VKPanel children={children} onClick={onClick} />;
};
