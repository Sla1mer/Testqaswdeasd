import { Panel, PanelHeader, PanelHeaderBack } from "@vkontakte/vkui";
import React from "react";

export const VKPanel = ({ children, onClick }) => {
    return (
        <Panel>
            <div className={"safe-area-header"}>
                <PanelHeader before={<PanelHeaderBack onClick={onClick} />}>
                    {children}
                </PanelHeader>
            </div>
        </Panel>
    );
};
