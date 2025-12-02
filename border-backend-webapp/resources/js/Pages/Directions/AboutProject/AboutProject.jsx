import styles from "./style.module.css";
import { useNavigate } from "react-router-dom";
import { Avatar, Button, Panel, Text } from "@vkontakte/vkui";
import React from "react";
import { useUser } from "@/abstract/UserContext.jsx";
import { ExternalActionButton } from "@/components/ExternalActionButton/ExternalActionButton.jsx";
import { PanelAbstract } from "@/shared/panel/panel.jsx";

export default function AboutProject() {
    const navigate = useNavigate();

    const { userId, firstname, platform, loading } = useUser();

    const openUrlInNewTab = (url) => {
        if (url) {
            window.open(url, "_blank", "noopener,noreferrer");
        }
    };

    const openUrlInSameTab = (url) => {
        if (url) {
            const fullUrl = url.startsWith("http") ? url : `https://${url}`;
            window.location.href = fullUrl;
        }
    };

    return (
        <Panel>
            <PanelAbstract
                onClick={() => {
                    navigate(`/`);
                }}
                path={`/`}
            >
                О проекте
            </PanelAbstract>

            <div>
                <img
                    src="/images/bordermain.png"
                    alt={"das"}
                    className="header-image-direction"
                />

                <div className={"text-info"} style={{ margin: "5%" }}>
                    <Text>
                        <strong>«Очереди на границе»</strong> — совместный
                        проект портала{" "}
                        <a
                            style={{ color: "cornflowerblue" }}
                            href={"https://kgd.ru/"}
                            target={"_blank"}
                        >
                            Калининград.Ru
                        </a>{" "}
                        и компании{" "}
                        <a
                            style={{ color: "cornflowerblue" }}
                            href={"https://conversationlab.ru/"}
                            target={"_blank"}
                        >
                            Conversation Lab_
                        </a>
                        .<br />
                        Здесь вы найдёте актуальную информацию о пересечении
                        границы между Россией, Беларусью, Грузией, Литвой и
                        Польшей. <br /> <br />
                        Прогнозы по времени прохождения контроля, оформление
                        документов, правила и нормы провоза товаров, полезные
                        советы по навигации и трансляция с камер в пунктах
                        пропуска — здесь есть всё, что нужно для пересечения
                        пункта пропуска на автомобиле и автобусе.
                        <br />
                        <strong>Система прогнозирования</strong> использует
                        современные модели машинного обучения для предсказания
                        времени ожидания на границе. Модели автоматически
                        обновляются на основе свежих данных, обеспечивая точные
                        прогнозы для каждого пункта пропуска. Система
                        анализирует множество факторов, включая время суток,
                        день недели, праздничные дни и исторические данные о
                        загруженности, чтобы предоставить наиболее достоверную
                        информацию.
                    </Text>
                </div>

                {/*<Section header="Реклама">*/}
                {/*    /!*<div id="adfox_173410731382385510" style={{display: "flex", justifyContent: "center"}}></div>*!/*/}

                {/*    <div id="adfox_174015303427275510"></div>*/}
                {/*</Section>*/}

                <div className={styles.aboutProjectButtonContainer}>
                    <div className={styles.buttonContainer}>
                        <ExternalActionButton
                            url="https://t.me/conversationlab"
                            text="Связаться с Conversation Lab_"
                            before={
                                <Avatar
                                    size={24}
                                    src="/images/logo-company.jpg"
                                />
                            }
                            platform={platform}
                        />

                        <ExternalActionButton
                            url="https://t.me/kgdrubot"
                            text="Связаться с Калининград.Ru"
                            before={
                                <Avatar size={24} src={"/images/logoK.jpg"} />
                            }
                            platform={platform}
                            style={{ marginTop: "10px", marginBottom: "10px" }}
                        />

                        <Button
                            onClick={() => navigate("/policy")}
                            // className={`${style.aboutProjectButton} ${style.noBorder}`}
                            style={{ width: "100%" }}
                            appearance={"accent"}
                        >
                            Пользовательское соглашение
                        </Button>
                    </div>
                </div>
            </div>
        </Panel>
    );
}
