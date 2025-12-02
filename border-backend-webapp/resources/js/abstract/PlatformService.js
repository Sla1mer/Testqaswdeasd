class PlatformService {
    async getUserId() {
        throw new Error("Not implemented");
    }
    async getFirstname() {
        throw new Error("Not implemented");
    }
    getPlatformName() {
        throw new Error("Not implemented");
    }
}

class VKPlatformService extends PlatformService {
    async getUserId() {
        try {
            const bridge = await import("@vkontakte/vk-bridge");
            const user = await bridge.default.send("VKWebAppGetUserInfo");
            if (user && user.id) return user.id;
        } catch (e) {
            /* ignore */
        }

        let params = window.location.search;
        if (!params && localStorage.getItem("vk_launch_params")) {
            params = localStorage.getItem("vk_launch_params");
        }
        const m = params.match(/vk_user_id=(\d+)/);
        return m ? m[1] : "";
    }

    async getFirstname() {
        try {
            const bridge = await import("@vkontakte/vk-bridge");
            const user = await bridge.default.send("VKWebAppGetUserInfo");
            if (user && user.first_name) return user.first_name;
            return null;
        } catch (e) {
            return null;
        }
    }

    getPlatformName() {
        return "vk";
    }
}

class TelegramPlatformService extends PlatformService {
    async getUserId() {
        try {
            const { retrieveLaunchParams } = await import("@tma.js/sdk");
            const params = retrieveLaunchParams();
            return params.initData?.user?.id || "";
        } catch (e) {
            return "undefined";
        }
    }

    async getFirstname() {
        try {
            const { retrieveLaunchParams } = await import("@tma.js/sdk");
            const params = retrieveLaunchParams();
            return params.initData?.user?.firstName || "";
        } catch (e) {
            return "undefined";
        }
    }

    getPlatformName() {
        return "telegram";
    }
}

function createPlatformService() {
    const hasVKParams =
        typeof window !== "undefined" &&
        (window.location.search.includes("vk_platform") ||
            window.location.search.includes("vk_user_id") ||
            localStorage.getItem("vk_launch_params"));

    if (hasVKParams) {
        return new VKPlatformService();
    }

    if (
        typeof window !== "undefined" &&
        window.Telegram &&
        window.Telegram.WebApp &&
        window.Telegram.WebApp.initData
    ) {
        return new TelegramPlatformService();
    }

    throw new Error("Unknown platform");
}

export default createPlatformService;
