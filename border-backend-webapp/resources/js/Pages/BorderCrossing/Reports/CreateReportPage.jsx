import React, { useEffect, useRef, useState } from "react";
import "../styles.css";
import "../border-info-styles.css";
import "./reports-styles.css";
import "./create-report-styles.css";
import {
    AppRoot,
    Button,
    Flex,
    FormItem,
    FormLayoutGroup,
    Group,
    Input,
    Panel,
    PanelHeader,
    Radio,
    Snackbar,
    Spinner,
    Textarea,
} from "@vkontakte/vkui";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ReportService from "@/API/ReportService.js";
import TransportService from "@/API/TransportService.js";
import UserActionService from "@/API/UserActionService.js";
import { useUser } from "@/abstract/UserContext.jsx";
import { PanelAbstract } from "@/shared/panel/panel.jsx";
import { IoBus, IoCar, IoWalk } from "react-icons/io5";

export default function CreateReportPage() {
    const location = useLocation();
    const [transports, setTransports] = useState([]);
    const [selectedDirection, setSelectedDirection] = useState("");
    const [selectedTransport, setSelectedTransport] = useState("");
    const [checkpointQueue, setCheckpointQueue] = useState("");
    const [timeEnterWaitingArea, setTimeEnterWaitingArea] = useState("");
    const [checkpointEntry, setCheckpointEntry] = useState("");
    const [checkpointExit, setCheckpointExit] = useState("");
    const [comment, setComment] = useState("");
    const [isFlippedDirection, setIsFlippedDirection] = useState(false);
    const [snackbar, setSnackbar] = useState(null);
    const [loadingReq, setLoadingReq] = useState(false);

    const { id } = useParams();
    const navigate = useNavigate();
    const directionCrossing = location.state?.directionCrossing;
    const direction = location.state?.direction;
    const { userId, firstname, platform, loading } = useUser();

    // Используем useRef для захвата последнего значения комментария
    const commentRef = useRef(comment);
    useEffect(() => {
        commentRef.current = comment;
    }, [comment]);

    useEffect(() => {
        TransportService.getAll()
            .then((r) => {
                if (!(r instanceof Error)) {
                    setTransports(r);
                }
            })
            .catch((r) => {
                console.error("Error fetching transports:", r);
            });
    }, [id]);

    // Валидация для кнопки
    const isFormValid = () => {
        if (!selectedTransport || !checkpointEntry || !checkpointExit)
            return false;
        if (
            ((!isFlippedDirection &&
                directionCrossing?.from_city?.country.name === "Беларусь") ||
                (isFlippedDirection &&
                    directionCrossing?.to_city?.country.name === "Беларусь")) &&
            selectedTransport !== "3" &&
            !timeEnterWaitingArea
        ) {
            return false;
        }
        return true;
    };

    const handleBack = () => {
        navigate(`/borderCrossing/${directionCrossing.id}/reports`, {
            state: {
                direction: direction,
                directionCrossing: directionCrossing,
            },
        });
    };

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoadingReq(true);
        const reportData = {
            border_crossing_id: id,
            transport_id: selectedTransport,
            user_id: userId,
            checkpoint_queue: checkpointQueue,
            checkpoint_entry: checkpointEntry,
            checkpoint_exit: checkpointExit,
            comment: commentRef.current,
            is_flipped_direction: isFlippedDirection,
            time_enter_waiting_area: timeEnterWaitingArea,
        };
        try {
            await ReportService.createReport(reportData);
            setSnackbar(
                <Snackbar onClose={() => setSnackbar(null)}>
                    Отчет успешно создан
                </Snackbar>,
            );
            // Переход обратно на страницу отчетов
            navigate(`/borderCrossing/${id}/reports`, {
                state: {
                    directionCrossing: directionCrossing,
                    direction: direction,
                    snackbarMessage: "Отчет успешно создан",
                },
            });
            await UserActionService.saveAction({
                user_id: userId,
                platform: platform,
                action_type: `Создал отчет по погран-переходу ${id} в ${isFlippedDirection ? "обратном" : "прямом"} направлении`,
            });
        } catch (error) {
            setSnackbar(
                <Snackbar
                    onClose={() => setSnackbar(null)}
                    appearance="negative"
                >
                    Произошла ошибка при создании отчета
                </Snackbar>,
            );
            console.error("Error creating report:", error);
        } finally {
            setLoadingReq(false);
        }
    };

    // Функция для прокрутки к полю комментария при его фокусе
    const handleCommentFocus = () => {
        setTimeout(() => {
            const commentElement = document.getElementById("commentTextarea");
            if (commentElement) {
                commentElement.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }
        }, 500);
    };

    if (!directionCrossing) {
        return (
            <AppRoot>
                <Panel>
                    <PanelHeader>Добавление отчета</PanelHeader>

                    <PanelAbstract
                        onClick={handleBack}
                        state={{
                            state: {
                                directionCrossing: directionCrossing,
                                direction: direction,
                            },
                        }}
                        path={`/borderCrossing/${directionCrossing.id}/reports`}
                    >
                        Добавление отчета
                    </PanelAbstract>

                    <Group>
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
                    </Group>
                </Panel>
            </AppRoot>
        );
    }

    // Логика отображения блоков в зависимости от направления и страны
    const isBelarusFrom =
        directionCrossing?.from_city?.country.name === "Беларусь";
    const isBelarusTo = directionCrossing?.to_city?.country.name === "Беларусь";
    const isBrestFrom = directionCrossing?.from_city?.name === "Брест";
    const isBrestTo = directionCrossing?.to_city?.name === "Брест";
    const isKamenniyLogFrom =
        directionCrossing?.from_city?.name === "Каменный Лог";
    const isKamenniyLogTo = directionCrossing?.to_city?.name === "Каменный Лог";
    const isBenyakoniFrom = directionCrossing?.from_city?.name === "Бенякони";
    const isBenyakoniTo = directionCrossing?.to_city?.name === "Бенякони";

    return (
        <AppRoot>
            <Panel>
                {platform === "telegram" && (
                    <PanelHeader>{`Добавление отчета`}</PanelHeader>
                )}

                <PanelAbstract
                    onClick={handleBack}
                    state={{
                        state: {
                            directionCrossing: directionCrossing,
                            direction: direction,
                        },
                    }}
                    path={`/borderCrossing/${directionCrossing.id}/reports`}
                >
                    Добавление отчета
                </PanelAbstract>
                <div className="container">
                    <FormLayoutGroup onSubmit={handleSubmit}>
                        <FormItem top="Выберите направление">
                            <Radio
                                name="direction"
                                value="false"
                                checked={!isFlippedDirection}
                                onChange={() => setIsFlippedDirection(false)}
                            >
                                {`${directionCrossing.from_city.country.name} -> ${directionCrossing.to_city.country.name}`}
                            </Radio>
                            <Radio
                                name="direction"
                                value="true"
                                checked={isFlippedDirection}
                                onChange={() => setIsFlippedDirection(true)}
                            >
                                {`${directionCrossing.to_city.country.name} -> ${directionCrossing.from_city.country.name}`}
                            </Radio>
                        </FormItem>
                        <FormItem top={"Выберите тип пересечения границы"}>
                            <FormLayoutGroup
                                mode="horizontal"
                                segmented
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                }}
                            >
                                {transports.map((transport, index) => {
                                    if (
                                        transport.name === "Car" &&
                                        directionCrossing.is_car
                                    ) {
                                        return (
                                            <Radio
                                                className="radio-button-margin"
                                                key={index}
                                                name="transport"
                                                value={transport.id}
                                                checked={
                                                    selectedTransport ===
                                                    String(transport.id)
                                                }
                                                onChange={() =>
                                                    setSelectedTransport(
                                                        String(transport.id),
                                                    )
                                                }
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                <IoCar size={24} />
                                            </Radio>
                                        );
                                    } else if (
                                        transport.name === "Bus" &&
                                        directionCrossing.is_bus
                                    ) {
                                        return (
                                            <Radio
                                                className="radio-button-margin"
                                                key={index}
                                                name="transport"
                                                value={transport.id}
                                                checked={
                                                    selectedTransport ===
                                                    String(transport.id)
                                                }
                                                onChange={() =>
                                                    setSelectedTransport(
                                                        String(transport.id),
                                                    )
                                                }
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                <IoBus size={24} />
                                            </Radio>
                                        );
                                    } else if (
                                        transport.name === "Walking" &&
                                        directionCrossing.is_walking
                                    ) {
                                        return (
                                            <Radio
                                                className="radio-button-margin"
                                                key={index}
                                                name="transport"
                                                value={transport.id}
                                                checked={
                                                    selectedTransport ===
                                                    String(transport.id)
                                                }
                                                onChange={() =>
                                                    setSelectedTransport(
                                                        String(transport.id),
                                                    )
                                                }
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                <IoWalk size={24} />
                                            </Radio>
                                        );
                                    }
                                    return null;
                                })}
                            </FormLayoutGroup>
                        </FormItem>

                        <div className="scrollable">
                            {((!isFlippedDirection && isBrestFrom) ||
                                (isFlippedDirection && isBrestTo)) &&
                            selectedTransport !== "3" ? (
                                <FormItem top="Время регистрации в зоне ожидания">
                                    <Input
                                        name="timeEnterWaitingArea"
                                        type="datetime-local"
                                        value={timeEnterWaitingArea}
                                        onChange={(e) =>
                                            setTimeEnterWaitingArea(
                                                e.target.value,
                                            )
                                        }
                                    />
                                </FormItem>
                            ) : ((!isFlippedDirection && isBelarusFrom) ||
                                  (isFlippedDirection && isBelarusTo)) &&
                              selectedTransport !== "3" ? (
                                <>
                                    {((!isFlippedDirection &&
                                        !isKamenniyLogFrom &&
                                        !isBenyakoniFrom) ||
                                        (isFlippedDirection &&
                                            !isKamenniyLogTo &&
                                            !isBenyakoniTo)) && (
                                        <FormItem top="Время подъезда к очереди в зону ожидания (необязательно)">
                                            <Input
                                                name="checkpointQueue"
                                                type="datetime-local"
                                                value={checkpointQueue}
                                                onChange={(e) =>
                                                    setCheckpointQueue(
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </FormItem>
                                    )}
                                    <FormItem top="Время въезда в зону ожидания">
                                        <Input
                                            name="timeEnterWaitingArea"
                                            type="datetime-local"
                                            value={timeEnterWaitingArea}
                                            onChange={(e) =>
                                                setTimeEnterWaitingArea(
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </FormItem>
                                </>
                            ) : (
                                <FormItem top="Время подъезда к очереди на КПП (необязательно)">
                                    <Input
                                        name="checkpointQueue"
                                        type="datetime-local"
                                        value={checkpointQueue}
                                        onChange={(e) =>
                                            setCheckpointQueue(e.target.value)
                                        }
                                    />
                                </FormItem>
                            )}
                            <FormItem top="Время въезда на первый КПП">
                                <Input
                                    name="checkpointEntry"
                                    type="datetime-local"
                                    value={checkpointEntry}
                                    onChange={(e) =>
                                        setCheckpointEntry(e.target.value)
                                    }
                                    required
                                />
                            </FormItem>
                            <FormItem top="Время выезда с последнего КПП">
                                <Input
                                    name="checkpointExit"
                                    type="datetime-local"
                                    value={checkpointExit}
                                    onChange={(e) =>
                                        setCheckpointExit(e.target.value)
                                    }
                                    required
                                />
                            </FormItem>
                            <FormItem top="Комментарий (необязательно)">
                                <Textarea
                                    id="commentTextarea"
                                    onClick={handleCommentFocus}
                                    name="comment"
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Напишите комментарий (необязательно)"
                                />
                            </FormItem>
                        </div>
                        <FormItem>
                            <Button
                                type="submit"
                                size="l"
                                stretched
                                loading={loadingReq}
                                disabled={!isFormValid() || loadingReq}
                                onClick={handleSubmit}
                            >
                                Отправить данные
                            </Button>
                        </FormItem>
                    </FormLayoutGroup>
                </div>
                {snackbar}
            </Panel>
        </AppRoot>
    );
}
