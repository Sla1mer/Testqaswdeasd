import "../styles.css";
import "../border-info-styles.css";
import "./reports-styles.css";
import "./report-btn-sort-style.css";
import {
    Accordion,
    AppRoot,
    Avatar,
    Button,
    ButtonGroup,
    CellButton,
    Flex,
    FormItem,
    FormLayoutGroup,
    Group,
    Input,
    ModalCard,
    Panel,
    PanelHeader,
    PanelHeaderBack,
    Radio,
    Snackbar,
    Spacing,
    Spinner,
    Text,
    Title,
} from "@vkontakte/vkui";
import { IoBus, IoCar, IoWalk } from "react-icons/io5";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ReportService from "@/API/ReportService.js";
import { useUser } from "@/abstract/UserContext.jsx";
import { PanelAbstract } from "@/shared/panel/panel.jsx";
import MainButton from "@/shared/main-button/MainButton.jsx";
import UserActionService from "@/API/UserActionService.js";
import { Icon28CancelCircleFillRed } from "@vkontakte/icons";

export default function ReportsPage() {
    const location = useLocation();
    const directionCrossing = location.state?.directionCrossing;
    const direction = location.state?.direction;

    const [snackbarVisible, setSnackbarVisible] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarAppearance, setSnackbarAppearance] = useState("");

    useEffect(() => {
        if (location.state?.snackbarMessage) {
            setSnackbarMessage(location.state.snackbarMessage);
            setSnackbarAppearance(location.state.snackbarAppearance || "");
            setSnackbarVisible(true);
            // Очистить snackbar из состояния навигации, чтобы при обновлении страницы он не показывался повторно
            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

    const [reports, setReports] = useState([]);
    const [filteredReports, setFilteredReports] = useState([]);
    const [expandedIndexes, setExpandedIndexes] = useState([]);
    const [dateEnd, setDateEnd] = useState("");
    const [loadingReq, setLoadingReq] = useState(true);
    const { id } = useParams();
    const navigate = useNavigate();
    const { userId, firstname, platform, loading } = useUser();

    useEffect(() => {
        if (!directionCrossing) return;
        setLoadingReq(true);
        ReportService.getAll(Number(id))
            .then((r) => {
                if (!(r instanceof Error)) {
                    setReports(r);
                    setFilteredReports(r);
                }
            })
            .finally(() => setLoadingReq(false));
    }, [id, directionCrossing]);

    const handleBack = () => {
        navigate(`/borderCrossing/info/${directionCrossing.id}`, {
            state: {
                direction: direction,
                directionCrossing: directionCrossing,
            },
        });
    };

    const handleFilterChange = (transportName) => {
        if (transportName === "All") {
            setFilteredReports(reports);
            return;
        }
        setFilteredReports(
            reports.filter((report) => report.transport.name === transportName),
        );
    };

    const handleApply = () => {
        setLoadingReq(true);
        ReportService.getAll(Number(id), dateEnd)
            .then((r) => {
                if (!(r instanceof Error)) {
                    setReports(r);
                    setFilteredReports(r);
                }
            })
            .finally(() => setLoadingReq(false));
    };

    const toggleAccordion = (index) => {
        setExpandedIndexes((prevState) => {
            if (prevState.includes(index)) {
                return prevState.filter((i) => i !== index);
            } else {
                return [...prevState, index];
            }
        });
    };

    const handleMainButtonClick = () => {
        navigate(`/borderCrossing/${id}/reports/create`, {
            state: {
                directionCrossing: directionCrossing,
                direction: direction,
            },
        });

        var data = {
            user_id: userId,
            platform: platform,
            action_type: `Перешел на страницу создания отчета по напавлению ${id}`,
        };

        UserActionService.saveAction(data);
    };

    const [open, setOpen] = React.useState(false);

    const handleDeleteReport = (reportId) => {
        ReportService.deleteReport({ id: reportId })
            .then(() => {
                setReports((prevReports) =>
                    prevReports.filter((report) => report.id !== reportId),
                );
                setFilteredReports((prevReports) =>
                    prevReports.filter((report) => report.id !== reportId),
                );
                setSnackbarMessage("Отчет удален");
                setSnackbarVisible(true);
                setOpen(false);
            })
            .catch(() => {
                setSnackbarMessage("Ошибка при удалении отчета");
                setSnackbarVisible(true);
                setOpen(false);
            });
    };

    const [deleteReportId, setDeleteReportId] = React.useState(null);

    useEffect(() => {
        if (snackbarVisible) {
            const timer = setTimeout(() => setSnackbarVisible(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [snackbarVisible]);

    useEffect(() => {
        const handleLoad = () => {
            if (window.Ya && window.yaContextCb) {
                window.yaContextCb.push(() => {
                    Ya.adfoxCode.create({
                        ownerId: 295558,
                        containerId: "adfox_174015319006385510",
                        params: {
                            pp: "h",
                            ps: "iwln",
                            p2: "jijs",
                        },
                    });
                });
            } else {
                console.error("Ya или yaContextCb не определены");
            }
        };

        // Проверяем, уже загружена ли страница
        if (document.readyState === "complete") {
            handleLoad();
        } else {
            // Ждем полной загрузки страницы
            window.addEventListener("load", handleLoad);
        }

        // Очистка при размонтировании компонента
        return () => {
            window.removeEventListener("load", handleLoad);
        };
    }, []);

    useEffect(() => {
        const handleLoad = () => {
            if (window.Ya && window.yaContextCb) {
                window.yaContextCb.push(() => {
                    Ya.adfoxCode.create({
                        ownerId: 295558,
                        containerId: "adfox_174015303427275510",
                        params: {
                            pp: "h",
                            ps: "iwlo",
                            p2: "jijs",
                        },
                    });
                });
            } else {
                console.error("Ya или yaContextCb не определены");
            }
        };

        // Проверяем, уже загружена ли страница
        if (document.readyState === "complete") {
            handleLoad();
        } else {
            // Ждем полной загрузки страницы
            window.addEventListener("load", handleLoad);
        }

        // Очистка при размонтировании компонента
        return () => {
            window.removeEventListener("load", handleLoad);
        };
    }, []);

    if (!directionCrossing) {
        return (
            <AppRoot>
                <Panel>
                    <PanelHeader
                        before={<PanelHeaderBack onClick={handleBack} />}
                    >
                        Отчеты
                    </PanelHeader>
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

    // Вспомогательные переменные для условий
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
                    <PanelHeader>
                        {`${directionCrossing.from_city.name} - ${directionCrossing.to_city.name}`}{" "}
                    </PanelHeader>
                )}

                <PanelAbstract
                    onClick={handleBack}
                    state={{
                        state: {
                            direction: direction,
                            directionCrossing: directionCrossing,
                        },
                    }}
                    path={`/borderCrossing/info/${directionCrossing.id}`}
                >
                    Отчеты
                </PanelAbstract>

                <Group>
                    <div className="container">
                        {(directionCrossing.from_city.name === "Брест" ||
                            directionCrossing.to_city.name === "Брест" ||
                            directionCrossing.from_city.name ===
                                "Каменный Лог" ||
                            directionCrossing.to_city.name === "Каменный Лог" ||
                            directionCrossing.from_city.name === "Бенякони" ||
                            directionCrossing.to_city.name === "Бенякони") && (
                            <div id="adfox_174015303427275510"></div>
                        )}

                        {(directionCrossing.from_city.name === "Мамоново II" ||
                            directionCrossing.to_city.name === "Мамоново II" ||
                            directionCrossing.from_city.name ===
                                "Багратионовск" ||
                            directionCrossing.to_city.name ===
                                "Багратионовск" ||
                            directionCrossing.from_city.name ===
                                "Чернышевское" ||
                            directionCrossing.to_city.name === "Чернышевское" ||
                            directionCrossing.from_city.name === "Советск" ||
                            directionCrossing.to_city.name === "Советск") && (
                            <div id="adfox_174015319006385510"></div>
                        )}

                        <div>
                            <Title
                                level="3"
                                weight="2"
                                style={{ marginBottom: 8 }}
                            >
                                Сортировать
                            </Title>

                            <FormLayoutGroup
                                mode={"horizontal"}
                                segmented
                                className={"form-layout-container"}
                            >
                                <FormItem>
                                    <Radio
                                        name="transport"
                                        onChange={() =>
                                            handleFilterChange("All")
                                        }
                                    >
                                        Все
                                    </Radio>
                                </FormItem>

                                <FormItem>
                                    <Radio
                                        name="transport"
                                        onChange={() =>
                                            handleFilterChange("Car")
                                        }
                                    >
                                        <IoCar size={24} />
                                    </Radio>
                                </FormItem>

                                <FormItem>
                                    <Radio
                                        name="transport"
                                        onChange={() =>
                                            handleFilterChange("Bus")
                                        }
                                    >
                                        <IoBus size={24} />
                                    </Radio>
                                </FormItem>
                            </FormLayoutGroup>
                            <FormItem top="Дата" style={{ padding: "5px" }}>
                                <Input
                                    name="dateEnd"
                                    type="date"
                                    value={dateEnd || ""}
                                    onChange={(e) => setDateEnd(e.target.value)}
                                    placeholder="Дата (необязательно)"
                                />
                                <Button
                                    onClick={handleApply}
                                    style={{
                                        marginTop: 8,
                                        width: "100%",
                                        padding: "6px",
                                        marginBottom: "16px",
                                    }}
                                >
                                    Сортировать
                                </Button>
                            </FormItem>
                        </div>
                        {/* Список отчетов */}
                        {loadingReq ? (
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
                        ) : filteredReports.length === 0 ? (
                            <Text>Нет отчетов</Text>
                        ) : (
                            filteredReports.map((report, index) => {
                                // Форматирование дат и времени
                                const entryTime = new Date(
                                    report.checkpoint_entry,
                                );
                                const exitTime = new Date(
                                    report.checkpoint_exit,
                                );
                                const options = {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                };
                                const optionsTime = {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                };
                                const formatter = new Intl.DateTimeFormat(
                                    "ru-RU",
                                    options,
                                );
                                const formatterTime = new Intl.DateTimeFormat(
                                    "ru-RU",
                                    optionsTime,
                                );
                                const formattedDateEntry =
                                    formatter.format(entryTime);
                                const formattedTimeEntry =
                                    formatterTime.format(entryTime);
                                const formattedDateExit =
                                    formatter.format(exitTime);
                                const formattedTimeExit =
                                    formatterTime.format(exitTime);

                                // Форматирование для очереди и зоны ожидания
                                let formattedDate = "";
                                let formattedTime = "";
                                let dateEnterWaitingArea = "";
                                let timeEnterWaitingArea = "";
                                if (report.checkpoint_queue) {
                                    const queueTime = new Date(
                                        report.checkpoint_queue,
                                    );
                                    formattedDate = formatter.format(queueTime);
                                    formattedTime =
                                        formatterTime.format(queueTime);
                                }
                                if (report.time_enter_waiting_area) {
                                    const enterWaitingAreaTime = new Date(
                                        report.time_enter_waiting_area,
                                    );
                                    dateEnterWaitingArea =
                                        formatter.format(enterWaitingAreaTime);
                                    timeEnterWaitingArea =
                                        formatterTime.format(
                                            enterWaitingAreaTime,
                                        );
                                }

                                // Условия для отображения блоков очереди и зоны ожидания
                                const isBelarusReport =
                                    (!report.is_flipped_direction &&
                                        isBelarusFrom) ||
                                    (report.is_flipped_direction &&
                                        isBelarusTo);
                                const isBrestReport =
                                    (!report.is_flipped_direction &&
                                        isBrestFrom) ||
                                    (report.is_flipped_direction && isBrestTo);
                                const isKamenniyLogReport =
                                    (!report.is_flipped_direction &&
                                        isKamenniyLogFrom) ||
                                    (report.is_flipped_direction &&
                                        isKamenniyLogTo);
                                const isBenyakoniReport =
                                    (!report.is_flipped_direction &&
                                        isBenyakoniFrom) ||
                                    (report.is_flipped_direction &&
                                        isBenyakoniTo);

                                return (
                                    <div
                                        key={report.id}
                                        style={{
                                            padding: "5px",
                                        }}
                                    >
                                        <div
                                            className="report-container report-section"
                                            style={
                                                index === 0
                                                    ? { marginTop: "2px" }
                                                    : {}
                                            }
                                        >
                                            <div className="title-crossing-container">
                                                <div
                                                    className="border-info-container"
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                    }}
                                                >
                                                    <div
                                                        className={
                                                            "avatar-stack-report"
                                                        }
                                                    >
                                                        <React.Fragment>
                                                            {!report.is_flipped_direction ? (
                                                                <div
                                                                    className={
                                                                        "report-elem-logo-container"
                                                                    }
                                                                >
                                                                    <Avatar
                                                                        size={
                                                                            20
                                                                        }
                                                                        src={`/${directionCrossing.from_city.country.logo}`}
                                                                    />
                                                                    <Avatar
                                                                        className={
                                                                            "to-logo-size"
                                                                        }
                                                                        size={
                                                                            20
                                                                        }
                                                                        src={`/to_logo.svg`}
                                                                    />
                                                                    <Avatar
                                                                        size={
                                                                            20
                                                                        }
                                                                        src={`/${directionCrossing.to_city.country.logo}`}
                                                                    />
                                                                </div>
                                                            ) : (
                                                                <div
                                                                    className={
                                                                        "report-elem-logo-container"
                                                                    }
                                                                >
                                                                    <Avatar
                                                                        size={
                                                                            20
                                                                        }
                                                                        src={`/${directionCrossing.to_city.country.logo}`}
                                                                    />
                                                                    <Avatar
                                                                        className={
                                                                            "to-logo-size"
                                                                        }
                                                                        size={
                                                                            20
                                                                        }
                                                                        src={`/to_logo.svg`}
                                                                    />
                                                                    <Avatar
                                                                        size={
                                                                            20
                                                                        }
                                                                        src={`/${directionCrossing.from_city.country.logo}`}
                                                                    />
                                                                </div>
                                                            )}
                                                        </React.Fragment>
                                                    </div>

                                                    <Text
                                                        weight="3"
                                                        style={{
                                                            marginLeft: 8,
                                                        }}
                                                    >
                                                        {
                                                            report.time_difference_text
                                                        }
                                                    </Text>
                                                </div>
                                                {report.transport.name ===
                                                "Car" ? (
                                                    <IoCar size={28} />
                                                ) : report.transport.name ===
                                                  "Bus" ? (
                                                    <IoBus size={28} />
                                                ) : report.transport.name ===
                                                  "Walking" ? (
                                                    <IoWalk size={28} />
                                                ) : null}
                                            </div>

                                            {report.checkpoint_queue && (
                                                <div className="time-desc-container">
                                                    <Text
                                                        weight="3"
                                                        style={{
                                                            fontSize: "12px",
                                                        }}
                                                    >
                                                        {isBelarusReport &&
                                                        report.transport
                                                            .name !== "Bus"
                                                            ? isBrestReport ||
                                                              isKamenniyLogReport ||
                                                              isBenyakoniReport
                                                                ? "Время регистрации в зоне ожидания:"
                                                                : "Время въезда в зону ожидания:"
                                                            : "Очередь перед КПП:"}
                                                    </Text>
                                                    <Text
                                                        weight="3"
                                                        style={{
                                                            fontSize: "12px",
                                                        }}
                                                    >
                                                        {formattedDate} в{" "}
                                                        {formattedTime}
                                                    </Text>
                                                </div>
                                            )}

                                            {isBelarusReport &&
                                                report.transport.name !==
                                                    "Bus" &&
                                                report.time_enter_waiting_area && (
                                                    <div className="time-desc-container">
                                                        <Text
                                                            weight="3"
                                                            style={{
                                                                fontSize:
                                                                    "12px",
                                                            }}
                                                        >
                                                            {isBrestReport ||
                                                            isKamenniyLogReport ||
                                                            isBenyakoniReport
                                                                ? "Регистрация в зоне ожидания:"
                                                                : "Въезд в зону ожидания:"}
                                                        </Text>
                                                        <Text
                                                            weight="3"
                                                            style={{
                                                                fontSize:
                                                                    "12px",
                                                            }}
                                                        >
                                                            {
                                                                dateEnterWaitingArea
                                                            }{" "}
                                                            в{" "}
                                                            {
                                                                timeEnterWaitingArea
                                                            }
                                                        </Text>
                                                    </div>
                                                )}
                                            <div className="time-desc-container">
                                                <Text
                                                    weight="3"
                                                    style={{ fontSize: "12px" }}
                                                >
                                                    Въезд на КПП:
                                                </Text>
                                                <Text
                                                    weight="3"
                                                    style={{ fontSize: "12px" }}
                                                >
                                                    {formattedDateEntry} в{" "}
                                                    {formattedTimeEntry}
                                                </Text>
                                            </div>
                                            <div
                                                className="time-desc-container"
                                                style={{ marginBottom: "15px" }}
                                            >
                                                <Text
                                                    weight="3"
                                                    style={{ fontSize: "12px" }}
                                                >
                                                    Выезд с КПП:
                                                </Text>
                                                <Text
                                                    weight="3"
                                                    style={{ fontSize: "12px" }}
                                                >
                                                    {formattedDateExit} в{" "}
                                                    {formattedTimeExit}
                                                </Text>
                                            </div>
                                            {report.comment && (
                                                <Accordion
                                                    expanded={expandedIndexes.includes(
                                                        index,
                                                    )}
                                                    onChange={() =>
                                                        toggleAccordion(index)
                                                    }
                                                >
                                                    <Accordion.Summary>
                                                        Комментарий
                                                    </Accordion.Summary>
                                                    <Accordion.Content>
                                                        <Text
                                                            style={{
                                                                wordBreak:
                                                                    "break-word",
                                                                overflowWrap:
                                                                    "break-word",
                                                                whiteSpace:
                                                                    "pre-wrap",
                                                                hyphens: "auto",
                                                            }}
                                                        >
                                                            {report.comment}
                                                        </Text>
                                                    </Accordion.Content>
                                                </Accordion>
                                            )}

                                            <CellButton
                                                onClick={() => {
                                                    setDeleteReportId(
                                                        report.id,
                                                    );
                                                    setOpen(true);
                                                }}
                                                style={{ marginTop: 8 }}
                                                appearance="negative"
                                            >
                                                Удалить
                                            </CellButton>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                        <Snackbar
                            onClose={() => setSnackbarVisible(false)}
                            duration={3000}
                            style={{
                                display: snackbarVisible ? "block" : "none",
                            }}
                        >
                            {snackbarMessage}
                        </Snackbar>

                        <MainButton
                            onClick={handleMainButtonClick}
                            content={"Добавить отчет"}
                        />
                    </div>
                </Group>

                <Snackbar
                    onClose={() => setSnackbarVisible(false)}
                    duration={3000}
                    appearance={snackbarAppearance}
                    style={{ display: snackbarVisible ? "block" : "none" }}
                >
                    {snackbarMessage}
                </Snackbar>

                <ModalCard
                    open={open}
                    onClose={() => setOpen(false)}
                    icon={<Icon28CancelCircleFillRed />}
                    title="Вы уверены, что хотите удалить отчет?"
                    actions={
                        <React.Fragment>
                            <Spacing size={16} />
                            <ButtonGroup gap="m" stretched>
                                <Button
                                    key="deny"
                                    size="l"
                                    mode="secondary"
                                    stretched
                                    onClick={() => setOpen(false)}
                                >
                                    Отмена
                                </Button>
                                <Button
                                    key="allow"
                                    size="l"
                                    mode="primary"
                                    stretched
                                    onClick={() =>
                                        handleDeleteReport(deleteReportId)
                                    }
                                >
                                    Удалить
                                </Button>
                            </ButtonGroup>
                        </React.Fragment>
                    }
                />
            </Panel>
        </AppRoot>
    );
}
