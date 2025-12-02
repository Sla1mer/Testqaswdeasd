import React, { useEffect, useState } from "react";
import { PanelAbstract } from "@/shared/panel/panel.jsx";
import {
    Button,
    FormItem,
    Group,
    Input,
    Panel,
    Radio,
    Select,
    Title,
} from "@vkontakte/vkui";
import { useNavigate } from "react-router-dom";
import BorderCrossingService from "@/API/BorderCrossingService.js";
import { IoBus, IoCar } from "react-icons/io5";
import ReportService from "@/API/ReportService.js";

function PredictPage() {
    const navigate = useNavigate();

    const handleBack = () => {
        navigate(`/`);
    };

    const [date, setDate] = useState("");
    const [crossings, setCrossings] = useState([]);
    const [selectedCrossingId, setSelectedCrossingId] = useState(null);
    const [directionOptions, setDirectionOptions] = useState([]);
    const [selectedDirection, setSelectedDirection] = useState(null);
    const [selectedTransport, setSelectedTransport] = useState(2);
    const [dateMessage, setDateMessage] = useState("");

    const handleDateChange = (e) => {
        const selectedDate = e.target.value;
        setDate(selectedDate);

        const today = new Date().toISOString().split("T")[0];
        if (selectedDate < today) {
            setDateMessage("на прошедшие даты прогноз невозможен");
        } else if (selectedDate === today) {
            setDateMessage(
                "сегодняшний прогноз надо смотреть на странице направления",
            );
        } else {
            setDateMessage("");
        }
    };

    useEffect(() => {
        BorderCrossingService.listWithCityNames().then((r) => {
            if (!(r instanceof Error)) {
                const excludedNames = [
                    "Бенякони — Šalčininkai",
                    "Советск — Panemunė",
                    "Брузги — Kuźnica",
                    "Берестовица — Bobrowniki",
                ];
                const filteredCrossings = r.filter(
                    (crossing) => !excludedNames.includes(crossing.name),
                );
                setCrossings(filteredCrossings);
            }
        });
    }, []);

    const genitive = {
        Россию: "России",
        Польшу: "Польши",
        Литву: "Литвы",
        Беларусь: "Беларуси",
        Грузию: "Грузии",
    };

    const accusative = {
        России: "Россию",
        Польши: "Польшу",
        Литвы: "Литву",
        Беларуси: "Беларусь",
        Грузии: "Грузию",
    };

    useEffect(() => {
        const crossing = crossings.find(
            (c) => c.id === Number(selectedCrossingId),
        );
        if (crossing) {
            const countries = crossing.country.split(" — ");
            if (countries.length === 2) {
                setDirectionOptions([
                    { id: 0, label: `Из ${countries[0]} в ${countries[1]}` },
                    {
                        id: 1,
                        label: `Из ${genitive[countries[1]]} в ${accusative[countries[0]]}`,
                    },
                ]);
                setSelectedDirection(0); // по умолчанию первое направление
            } else {
                setDirectionOptions([]);
            }
        } else {
            setDirectionOptions([]);
        }
    }, [selectedCrossingId, crossings]);

    const today = new Date().toISOString().split("T")[0];
    const isFormValid =
        date &&
        date > today &&
        selectedCrossingId &&
        selectedDirection !== null &&
        selectedTransport !== 0;

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Получаем данные о выбранном crossing
        const selectedCrossing = crossings.find(
            (c) => c.id === Number(selectedCrossingId),
        );
        const countries = selectedCrossing.country.split(" — ");

        const responseData = {
            request_date: date,
            border_crossing_id: selectedCrossingId,
            transport_id: selectedTransport,
            is_flipped_direction: selectedDirection,
        };

        // Отправка данных на сервер
        try {
            const result = await ReportService.predict(responseData);

            console.log("Response from API:", result);

            navigate("/resultPredict", {
                state: {
                    resultData: result.original,
                    formData: {
                        crossingName: selectedCrossing.name,
                        fromCountry:
                            selectedDirection === 0
                                ? countries[0]
                                : genitive[countries[1]],
                        toCountry:
                            selectedDirection === 0
                                ? countries[1]
                                : accusative[countries[0]],
                        transport: selectedTransport,
                        date: date,
                    },
                },
            });
        } catch (error) {
            console.error("Ошибка при отправке данных:", error);
        }
    };

    return (
        <Panel>
            <PanelAbstract onClick={handleBack} state={{}} path={`/`}>
                Прогноз прохождения пограничных переходов
            </PanelAbstract>

            <Group
                header={
                    <Title
                        level="2"
                        style={{ padding: "12px 10%", textAlign: "center" }}
                    >
                        Прогноз прохождения пограничных переходов
                    </Title>
                }
            >
                <FormItem top="Дата" style={{ padding: "20px" }}>
                    {/*<Input*/}
                    {/*    name="date"*/}
                    {/*    type="date"*/}
                    {/*    value={date || ""}*/}
                    {/*    onChange={(e) => setDate(e.target.value)}*/}
                    {/*    placeholder="Дата"*/}
                    {/*/>*/}

                    <Input
                        name="date"
                        type="date"
                        value={date || ""}
                        onChange={handleDateChange}
                        placeholder="Дата"
                        min={new Date().toISOString().split("T")[0]} // запрет выбора прошлых дат в календаре
                    />

                    {dateMessage && (
                        <div
                            style={{
                                color: date.includes(
                                    new Date().toISOString().split("T")[0],
                                )
                                    ? "orange"
                                    : "red",
                                marginTop: 5,
                            }}
                        >
                            {dateMessage}
                        </div>
                    )}

                    <Select
                        style={{ margin: "10px 0" }}
                        value={selectedCrossingId || ""}
                        onChange={(e) => setSelectedCrossingId(e.target.value)}
                        placeholder="Выберите пограничный переход"
                        options={crossings.map((c) => ({
                            label: c.name,
                            value: c.id,
                        }))}
                        required
                    />

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-around",
                        }}
                    >
                        <Radio
                            name="transport"
                            checked={selectedTransport === 2}
                            onChange={() => setSelectedTransport(2)}
                        >
                            <IoCar size={24} />
                        </Radio>

                        <Radio
                            name="transport"
                            checked={selectedTransport === 3}
                            onChange={() => setSelectedTransport(3)}
                        >
                            <IoBus size={24} />
                        </Radio>
                    </div>

                    {/* Динамические радио кнопки для направлений */}
                    <div>
                        {directionOptions.map((dir) => (
                            <Radio
                                key={dir.id}
                                name="direction"
                                checked={selectedDirection === dir.id}
                                onChange={() => setSelectedDirection(dir.id)}
                            >
                                {dir.label}
                            </Radio>
                        ))}
                    </div>

                    <Button
                        type="submit"
                        size="l"
                        stretched
                        onClick={handleSubmit}
                        disabled={!isFormValid}
                    >
                        Получить прогноз
                    </Button>
                </FormItem>
            </Group>
        </Panel>
    );
}

export default PredictPage;
