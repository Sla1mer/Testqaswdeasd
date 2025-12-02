export async function getAuthHeader() {
    let vkLaunchParams = localStorage.getItem("vk_launch_params");

    if (vkLaunchParams) {
        const params = Object.fromEntries(new URLSearchParams(vkLaunchParams));
        const sign = params.sign;
        delete params.sign;
        const signParams = new URLSearchParams({ ...params, sign }).toString();
        return `vma ${signParams}`;
    }

    const search = window.location.search;
    if (search.includes("vk_user_id") && search.includes("sign")) {
        localStorage.setItem("vk_launch_params", search); // сразу сохраним для будущих страниц
        const params = Object.fromEntries(new URLSearchParams(search));
        const sign = params.sign;
        delete params.sign;
        const signParams = new URLSearchParams({ ...params, sign }).toString();
        return `vma ${signParams}`;
    }

    if (
        window.Telegram &&
        window.Telegram.WebApp &&
        window.Telegram.WebApp.initData
    ) {
        try {
            const { retrieveLaunchParams } = await import("@tma.js/sdk");
            const params = retrieveLaunchParams();
            return `tma ${params.initDataRaw}`;
        } catch (e) {
            return "tma undefined";
        }
    }

    return "unknown";
}
