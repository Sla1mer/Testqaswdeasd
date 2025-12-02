export const isInTelegram =
    typeof window.Telegram !== "undefined" && window.Telegram.WebApp?.initData;

export function isInVK() {
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    return params.has("vk_user_id");
}
