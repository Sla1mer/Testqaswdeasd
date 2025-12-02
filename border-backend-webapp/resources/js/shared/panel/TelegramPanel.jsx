import { usePlatformBackButton } from "@/hooks/usePlatformBackButton.js";

export const TelegramPanel = ({ path, state = undefined }) => {
    usePlatformBackButton(path, state);
};
