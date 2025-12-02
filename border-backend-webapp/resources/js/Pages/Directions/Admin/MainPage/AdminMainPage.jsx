import React, { useState } from "react";
import { Panel, Tabs, TabsItem } from "@vkontakte/vkui";
import AdminPage from "@/Pages/Directions/Admin/AdminPage.jsx";
import BanUsers from "@/Pages/Directions/Admin/BanUsers.jsx";
import EventAdminPage from "@/Pages/Directions/Admin/EventAdminPage.jsx";
import ChartCountryPage from "@/Pages/Directions/Admin/ChartCountryPage/ChartCountryPage.jsx";
import ChartCountUniqueUserPage from "@/Pages/Directions/Admin/ChartCountUniqueUserPage/ChartCountUniqueUserPage.jsx";
import ChartReportPage from "@/Pages/Directions/Admin/ChartReportPage/ChartReportPage.jsx";
import ChartActionPage from "@/Pages/Directions/Admin/ChartActionPage/ChartActionPage.jsx";
import { useNavigate } from "react-router-dom";
import { PanelAbstract } from "@/shared/panel/panel.jsx";
import ArticlePage from "@/Pages/Directions/Admin/ArticlesPage/CreateArticlesPage/ArticleCreatePage.jsx";
import AdminAllArticlesPage from "@/Pages/Directions/Admin/ArticlesPage/AdminArticlesPage.jsx";

const tabIcons = [
    (iconColor) => (
        <svg
            width="25px"
            height="25px"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M10.3009 13.6949L20.102 3.89742M10.5795 14.1355L12.8019 18.5804C13.339 19.6545 13.6075 20.1916 13.9458 20.3356C14.2394 20.4606 14.575 20.4379 14.8492 20.2747C15.1651 20.0866 15.3591 19.5183 15.7472 18.3818L19.9463 6.08434C20.2845 5.09409 20.4535 4.59896 20.3378 4.27142C20.2371 3.98648 20.013 3.76234 19.7281 3.66167C19.4005 3.54595 18.9054 3.71502 17.9151 4.05315L5.61763 8.2523C4.48114 8.64037 3.91289 8.83441 3.72478 9.15032C3.56153 9.42447 3.53891 9.76007 3.66389 10.0536C3.80791 10.3919 4.34498 10.6605 5.41912 11.1975L9.86397 13.42C10.041 13.5085 10.1295 13.5527 10.2061 13.6118C10.2742 13.6643 10.3352 13.7253 10.3876 13.7933C10.4468 13.87 10.491 13.9585 10.5795 14.1355Z"
                stroke={iconColor}
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    ),
    (iconColor) => (
        <svg
            width="20px"
            height={"20px"}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M8 7C9.65685 7 11 5.65685 11 4C11 2.34315 9.65685 1 8 1C6.34315 1 5 2.34315 5 4C5 5.65685 6.34315 7 8 7Z"
                fill={iconColor}
            />
            <path
                d="M14 12C14 10.3431 12.6569 9 11 9H5C3.34315 9 2 10.3431 2 12V15H14V12Z"
                fill={iconColor}
            />
        </svg>
    ),
    (iconColor) => (
        <svg
            width="20px"
            height={"20px"}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M8.29289 3.70711L1 11V15H5L12.2929 7.70711L8.29289 3.70711Z"
                fill={iconColor}
            />
            <path
                d="M9.70711 2.29289L13.7071 6.29289L15.1716 4.82843C15.702 4.29799 16 3.57857 16 2.82843C16 1.26633 14.7337 0 13.1716 0C12.4214 0 11.702 0.297995 11.1716 0.828428L9.70711 2.29289Z"
                fill={iconColor}
            />
        </svg>
    ),
    (iconColor) => (
        <svg
            width="20px"
            height={"20px"}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M1 1V16H3V10H7L9 12H15V3H9L7 1H1Z" fill={iconColor} />
        </svg>
    ),
    (iconColor) => (
        <svg
            width="20px"
            height={"20px"}
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
        >
            <path
                fill={iconColor}
                fill-rule="evenodd"
                d="M4 1a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V7.414A2 2 0 0017.414 6L13 1.586A2 2 0 0011.586 1H4zm0 2h7.586L16 7.414V17H4V3zm2 2a1 1 0 000 2h5a1 1 0 100-2H6zm-1 5a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h8a1 1 0 100-2H6z"
            />
        </svg>
    ),
    (iconColor) => (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20px"
            height="20px"
            viewBox="0 0 24 24"
        >
            <path d="M0 0h24v24H0z" fill="none" />
            <path
                d="M17 10H7v2h10v-2zm2-7h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zm-5-5H7v2h7v-2z"
                fill={iconColor}
            />
        </svg>
    ),
    (iconColor) => (
        <svg
            width="20px"
            height="20px"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8C0 3.58172 3.58172 0 8 0C12.4183 0 16 3.58172 16 8ZM10.3128 12.4341C9.62116 12.7956 8.83445 13 8 13C5.23858 13 3 10.7614 3 8C3 7.16555 3.20441 6.37884 3.5659 5.68722L10.3128 12.4341ZM12.4341 10.3128L5.68722 3.5659C6.37884 3.20441 7.16555 3 8 3C10.7614 3 13 5.23858 13 8C13 8.83445 12.7956 9.62116 12.4341 10.3128Z"
                fill={iconColor}
            />
        </svg>
    ),
    (iconColor) => (
        <svg fill={iconColor} width="20px" height="20px" viewBox="0 0 256 256" id="Flat"
             xmlns="http://www.w3.org/2000/svg">
            <path
                d="M56.02344,136.00094a8.00039,8.00039,0,0,1-8,8h-24a8,8,0,1,1,0-16h8v-64h-8a8,8,0,0,1,0-16h16c.04052,0,.08008.00537.1206.00586.15235.00293.30371.01221.45557.02344.11963.0083.23974.01611.35791.02979.126.01464.25.03662.375.05712.13965.02295.27881.04541.416.0752.10157.02246.20166.05176.30225.07812.15234.03956.30518.07911.45361.12745.09229.03027.18262.06689.27393.10009.11963.044.24219.082.35889.13184.02881.01172.05566.02783.08447.04053.10254.04443.20215.09668.30273.1455.12647.062.25391.12159.37647.19.12207.06738.23926.14306.35791.21679.0957.06006.19336.11719.28613.18116.12988.08886.2544.18652.3794.28369.07763.06006.15673.11718.23193.18017.11963.1001.2334.208.34766.31592.05761.05469.12011.10449.17627.16065.01757.01757.0332.03759.05078.05517.09765.1001.18994.20654.2832.312.06006.06787.125.13086.18262.20069.023.02832.043.05957.06591.08838.07374.09228.14307.189.2129.28515.09082.124.18066.249.26416.37842.02148.0332.04638.063.06787.09668l33.21582,53.146,33.21582-53.146c.02148-.03369.04638-.06348.06787-.09668.08349-.1294.17334-.2544.26416-.37842.06982-.09619.13916-.19287.21289-.28515.02295-.02881.04248-.06006.06592-.08838.05761-.06983.123-.13282.18261-.20069.09327-.10595.18555-.21191.28321-.31152.01758-.01807.03271-.03809.05078-.05566.05615-.05665.11914-.10645.17724-.16114.11377-.10742.22706-.21533.3462-.31494.07617-.06348.15625-.12158.23437-.18262.12451-.09619.248-.19336.37695-.28173.09327-.064.19092-.1211.28711-.18116.11866-.07373.23584-.1499.35743-.21728s.248-.12647.373-.188c.10254-.04932.20313-.10254.30713-.14746.02832-.0127.05469-.02832.0835-.04.11523-.04883.23633-.08643.35449-.12988.09326-.03418.18506-.07178.2793-.10254.14746-.04785.29834-.08692.44922-.12647.10205-.02685.20361-.05615.30664-.07861.13525-.02979.273-.05176.41064-.07422.127-.02148.25342-.04346.38135-.05859.11621-.01319.23437-.021.35205-.0293.15381-.01123.30713-.021.46191-.02344.03955-.00049.07813-.00586.11817-.00586h16a8,8,0,0,1,0,16h-8v64h8a8,8,0,0,1,0,16h-24a8,8,0,0,1,0-16V83.89547L86.80762,124.24118a8.00063,8.00063,0,0,1-13.56836,0L48.02344,83.89547v44.10547A8.00039,8.00039,0,0,1,56.02344,136.00094Zm112-24h72a8,8,0,0,0,0-16h-72a8,8,0,0,0,0,16Zm72,16h-72a8,8,0,0,0,0,16h72a8,8,0,0,0,0-16Zm0,32h-168a8,8,0,0,0,0,16h168a8,8,0,0,0,0-16Zm0,32h-168a8,8,0,0,0,0,16h168a8,8,0,0,0,0-16Z"/>
        </svg>
    ),
];

const AdminMainPage = () => {
    const [selectedTab, setSelectedTab] = useState(0);

    // Например, цвет иконки: черный для светлой темы, белый для темной
    // const iconColor = window.Telegram?.WebApp?.colorScheme === "dark" ? "#fff" : "#000";

    const iconColor = "var(--vkui--color_icon_primary, #000)";

    const navigate = useNavigate();

    return (
        <Panel>
            <PanelAbstract
                onClick={() => {
                    navigate(`/`);
                }}
                path={`/`}
            >
                Админ-панель
            </PanelAbstract>

            <div
                style={{
                    position: "sticky",
                    top: 0,
                    background: "var(--vkui--color_background_content, #fff)",
                    zIndex: 10,
                }}
            >
                <Tabs>
                    {tabIcons.map((Icon, idx) => (
                        <TabsItem
                            key={idx}
                            selected={selectedTab === idx}
                            onClick={() => setSelectedTab(idx)}
                            before={Icon(iconColor)}
                        >
                            {/* Можно добавить подпись: {tabTitles[idx]} */}
                        </TabsItem>
                    ))}
                </Tabs>
            </div>

            <div style={{marginTop: 24}}>
                {selectedTab === 0 && <AdminPage/>}
                {selectedTab === 1 && <ChartCountUniqueUserPage/>}
                {selectedTab === 2 && <ChartActionPage/>}
                {selectedTab === 3 && <ChartCountryPage/>}
                {selectedTab === 4 && <ChartReportPage/>}
                {selectedTab === 5 && <EventAdminPage/>}
                {selectedTab === 6 && <BanUsers/>}
                {selectedTab === 7 && <AdminAllArticlesPage/>}
            </div>
        </Panel>
    );
};

export default AdminMainPage;
