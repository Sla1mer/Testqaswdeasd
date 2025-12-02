import React, { useEffect, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppRouting } from "@/Pages/AppRouting.jsx";
import { TwaAnalyticsProvider } from "@tonsolutions/telemetree-react";
import { AdaptivityProvider, AppRoot, ConfigProvider } from "@vkontakte/vkui";
import { UserProvider } from "@/abstract/UserContext.jsx";

export const TGProvider = () => {
    const [SDKProvider, setSdkProvider] = useState(null);

    useEffect(() => {
        import("@tma.js/sdk-react").then((module) => {
            setSdkProvider(() => module.SDKProvider);
        });
    }, []);

    if (!SDKProvider) {
        return <div>Loading SDK...</div>;
    }

    return (
        <TwaAnalyticsProvider
            projectId="2e26843c-c1c0-4e36-bfd4-41ea5d2aecdd"
            apiKey="b8730ede-7f5b-4f31-9772-55a4a3f26e3d"
            appName="kminitch"
        >
            <SDKProvider debug acceptCustomStyles>
                <ConfigProvider>
                    <AdaptivityProvider>
                        <AppRoot>
                            <BrowserRouter>
                                <UserProvider>
                                    <AppRouting />
                                </UserProvider>
                            </BrowserRouter>
                        </AppRoot>
                    </AdaptivityProvider>
                </ConfigProvider>
            </SDKProvider>
        </TwaAnalyticsProvider>
    );
};
