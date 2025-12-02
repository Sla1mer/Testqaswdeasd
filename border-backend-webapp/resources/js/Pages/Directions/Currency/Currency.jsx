import "../../Directions/styles.css";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CurrencyService from "@/API/CurrencyService.js";
import { CurrencyBankCard } from "@/Pages/Directions/Currency/Components/CurrencyBankCard.jsx";
import { Flex, Panel, Spinner } from "@vkontakte/vkui";
import { PanelAbstract } from "@/shared/panel/panel.jsx";

export default function Currency() {
    const navigate = useNavigate();

    const [currencyInfo, setCurrencyInfo] = useState([]);

    useEffect(() => {
        CurrencyService.getAllCurrency()
            .then((r) => {
                if (r instanceof Error) {
                } else {
                    setCurrencyInfo(r);
                }
            })
            .catch((r) => {});
    }, []);

    return (
        <Panel>
            <PanelAbstract
                onClick={() => {
                    navigate(`/`);
                }}
                path={`/`}
            >
                Курсы валют
            </PanelAbstract>

            <div>
                {currencyInfo.length !== 0 ? (
                    <>
                        <CurrencyBankCard
                            currencyInfo={currencyInfo["energotrans_RU"]}
                            cityName={"Калининград"}
                            urlBank={"https://www.energotransbank.com/"}
                        />
                        <CurrencyBankCard
                            currencyInfo={currencyInfo["kanbo_PL"]}
                            cityName={"Польша"}
                            urlBank={
                                "https://www.ka-bro.eu/oddzialy/kantor-grzechotki-przejscie-graniczne"
                            }
                        />
                        <CurrencyBankCard
                            currencyInfo={currencyInfo["myfin_BY"]}
                            cityName={"Беларусь"}
                            urlBank={"https://myfin.by/"}
                        />
                        <CurrencyBankCard
                            currencyInfo={currencyInfo["girocredit_Georgia"]}
                            cityName={"Грузия"}
                            urlBank={
                                "https://girocredit.ge/currencies/?lang=ru"
                            }
                        />
                    </>
                ) : (
                    <>
                        <div className="loader-overlay">
                            <Flex
                                aria-busy={true}
                                aria-live="polite"
                                direction="column"
                                gap={32}
                                margin="auto"
                            >
                                <Spinner
                                    style={{
                                        color: "var(--vkui--color_text_primary)",
                                    }}
                                    size="xl"
                                    noColor={true}
                                />
                            </Flex>
                        </div>
                    </>
                )}
            </div>
        </Panel>
    );
}
