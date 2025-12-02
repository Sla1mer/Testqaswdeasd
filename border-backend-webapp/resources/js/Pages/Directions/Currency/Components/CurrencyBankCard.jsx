import "./styles.css";
import "../../../Directions/Components/styles.css";
import React from "react";
import { Div, Text } from "@vkontakte/vkui";

export function CurrencyBankCard({ currencyInfo, cityName, urlBank }) {
    const openUrlInNewTab = (url) => {
        if (url) {
            window.open(url, "_blank", "noopener,noreferrer");
        }
    };

    function renderCurrencyCell(
        currency,
        diffKey = "diffBuy",
        valueKey = "buy",
    ) {
        if (!currency) return null;
        return (
            <>
                {currency[valueKey]}
                {currency[diffKey] !== 0 && (
                    <>
                        {currency[diffKey] < 0 ? (
                            <img
                                className={"currency-diff-image"}
                                src={"images/down_arrow.png"}
                                alt={"flag"}
                            />
                        ) : (
                            currency[diffKey] > 0 && (
                                <img
                                    className={"currency-diff-up-image"}
                                    src={"images/up_arrow.png"}
                                    alt={"flag"}
                                />
                            )
                        )}
                        {currency[diffKey] > 0 ? (
                            <p style={{ fontSize: "12px" }}>
                                (+{currency[diffKey]})
                            </p>
                        ) : (
                            <p style={{ fontSize: "12px" }}>
                                ({currency[diffKey]})
                            </p>
                        )}
                    </>
                )}
            </>
        );
    }

    return (
        <Div>
            <div className="container-card-rate">
                <div className={"header-card"}>
                    <Text>{cityName}</Text>

                    <img
                        className={"logo-bank"}
                        width={"40%"}
                        src={`${currencyInfo["bank"]["logo"]}`}
                        alt={"logo"}
                        onClick={() => openUrlInNewTab(urlBank)}
                    />
                </div>

                <table className={"table-card"}>
                    <thead>
                        <tr>
                            <th scope="col">ВАЛЮТА</th>
                            <th scope="col">ПОКУПКА</th>
                            <th scope="col">ПРОДАЖА</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <th scope="row" width={"35%"}>
                                <div className={"currency-row"}>
                                    <img
                                        className={"currency-image"}
                                        src={"images/america_flag.png"}
                                        alt={"flag"}
                                    />
                                    USD
                                </div>
                            </th>
                            <td>
                                <div className={"currency-row"}>
                                    {renderCurrencyCell(
                                        currencyInfo?.currency?.usd,
                                        "diffBuy",
                                        "buy",
                                    )}
                                </div>
                            </td>

                            <td>
                                <div className={"currency-row"}>
                                    {renderCurrencyCell(
                                        currencyInfo?.currency?.usd,
                                        "diffSell",
                                        "sell",
                                    )}
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <th scope="row" width={"35%"}>
                                <div className={"currency-row"}>
                                    <img
                                        className={"currency-image"}
                                        src={"images/eu_flag.png"}
                                        alt={"flag"}
                                    />
                                    EUR
                                </div>
                            </th>

                            <td width={"35%"}>
                                <div className={"currency-row"}>
                                    {renderCurrencyCell(
                                        currencyInfo?.currency?.eur,
                                        "diffBuy",
                                        "buy",
                                    )}
                                </div>
                            </td>

                            <td width={"35%"}>
                                <div className={"currency-row"}>
                                    {renderCurrencyCell(
                                        currencyInfo?.currency?.eur,
                                        "diffSell",
                                        "sell",
                                    )}
                                </div>
                            </td>
                        </tr>
                        {!currencyInfo["currency"]["pln"] ? (
                            <tr>
                                <th scope="row" width={"35%"}>
                                    <div className={"currency-row"}>
                                        <img
                                            className={"currency-image"}
                                            src={"images/russia_flag.png"}
                                            alt={"flag"}
                                        />

                                        {cityName === "Польша" ||
                                        cityName === "Грузия"
                                            ? `RUB*`
                                            : `RUB`}
                                    </div>
                                </th>

                                <td width={"35%"}>
                                    <div className={"currency-row"}>
                                        {renderCurrencyCell(
                                            currencyInfo?.currency?.rub,
                                            "diffBuy",
                                            "buy",
                                        )}
                                    </div>
                                </td>

                                <td width={"35%"}>
                                    <div className={"currency-row"}>
                                        {renderCurrencyCell(
                                            currencyInfo?.currency?.rub,
                                            "diffSell",
                                            "sell",
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            <tr>
                                <th scope="row" width={"35%"}>
                                    <div className={"currency-row"}>
                                        <img
                                            className={"currency-image"}
                                            src={"images/poland_flag.png"}
                                            alt={"flag"}
                                        />
                                        PLN
                                    </div>
                                </th>
                                <td width={"35%"}>
                                    <div className={"currency-row"}>
                                        {renderCurrencyCell(
                                            currencyInfo?.currency?.pln,
                                            "diffBuy",
                                            "buy",
                                        )}
                                    </div>
                                </td>

                                <td width={"35%"}>
                                    <div className={"currency-row"}>
                                        {renderCurrencyCell(
                                            currencyInfo?.currency?.pln,
                                            "diffSell",
                                            "sell",
                                        )}
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>

                    {cityName === "Польша" ? (
                        <caption>
                            <i>
                                * - курс рубля к злотому представлен в виде
                                курса злотого к рублю для более удобного
                                сравнения курсов в банках Польши и России.
                            </i>
                        </caption>
                    ) : (
                        cityName === "Грузия" && (
                            <caption>
                                <i>
                                    * - курс рубля к лари представлен в виде
                                    курса лари к рублю для более удобного
                                    сравнения курсов
                                </i>
                            </caption>
                        )
                    )}
                </table>
            </div>
        </Div>
    );
}
