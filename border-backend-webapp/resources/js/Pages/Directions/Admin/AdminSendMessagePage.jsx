import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    AppRoot,
    Avatar,
    Button,
    Chip,
    ChipsSelect,
    CustomSelectOption,
    Div,
    File,
    FormItem,
    Group,
    IconButton,
    Input,
    Panel,
    SimpleCell,
    Snackbar,
    Spacing,
    Text,
    Textarea,
    View,
} from "@vkontakte/vkui";
import {
    Icon24Cancel,
    Icon28CheckCircleOutline,
    Icon28ErrorCircleOutline,
} from "@vkontakte/icons";

import UserActionService from "@/API/UserActionService.js";
import TGPushService from "@/API/TGPushService.js";
import { PanelAbstract } from "@/shared/panel/panel.jsx";

export default function AdminSendMessagePage() {
    const navigate = useNavigate();
    const location = useLocation();
    const usersId = location.state?.usersId?.usersId || [];
    const platform = location.state?.platform || "telegram";
    const [text, setText] = useState("");
    const [campaign, setCampaign] = useState("");
    const [userIdText, setUserIdText] = useState("");
    const [countPush, setCountPush] = useState("");
    const [tgPushes, setTGPushes] = useState([]);
    const [files, setFiles] = useState([]);
    const [charCount, setCharCount] = useState(0);
    const [selectedCampaigns, setSelectedCampaigns] = useState([]);
    const [snackbar, setSnackbar] = useState(null);

    useEffect(() => {
        TGPushService.getTGPush().then((r) => {
            if (!(r instanceof Error)) setTGPushes(r);
        });
    }, []);

    // Формируем options для ChipsSelect
    const campaignOptions = tgPushes.map((push) => ({
        value: String(push.id),
        label: push.campaign_name,
        success_push: Array.isArray(push.success_push)
            ? push.success_push
            : JSON.parse(push.success_push),
    }));

    // Преобразуем выбранные кампании в массив user_id
    const selectedUserIds = selectedCampaigns
        .map((option) => option.success_push)
        .flat()
        .filter(Boolean);

    // Обработчики
    const handleFileChange = (e) => {
        const newFiles = Array.from(e.target.files || []);
        setFiles((prevFiles) => [...prevFiles, ...newFiles]);
    };

    const handleDeleteFile = (idx) => {
        if (window.confirm("Вы уверены, что хотите удалить этот файл?")) {
            setFiles((prevFiles) => prevFiles.filter((_, i) => i !== idx));
        }
    };

    function showSnackbar({ message, success }) {
        setSnackbar(
            <Snackbar
                onClose={() => setSnackbar(null)}
                before={
                    success ? (
                        <Avatar
                            size={24}
                            style={{
                                background:
                                    "var(--vkui--color_background_positive)",
                            }}
                        >
                            <Icon28CheckCircleOutline fill="#fff" />
                        </Avatar>
                    ) : (
                        <Avatar
                            size={24}
                            style={{
                                background:
                                    "var(--vkui--color_background_negative)",
                            }}
                        >
                            <Icon28ErrorCircleOutline fill="#fff" />
                        </Avatar>
                    )
                }
                duration={3600}
            >
                {message}
            </Snackbar>,
        );
    }

    const handleSendMessage = () => {
        if (text.length > 800) {
            showSnackbar({
                message:
                    "Текст сообщения превышает максимальный лимит в 800 символов.",
                success: false,
            });
            return;
        }

        if (userIdText !== "") {
            const tempUserId = [parseInt(userIdText)];
            UserActionService.sendMessage({
                text: text,
                files: files,
                usersIds: tempUserId,
                countPush: 0,
                selectedUserIds: selectedUserIds,
                platform: platform,
            })
                .then((response) =>
                    showSnackbar({
                        message: `${response.message}`,
                        success: true,
                    }),
                )
                .catch(() =>
                    showSnackbar({
                        message: "Ошибка при отправке сообщения.",
                        success: false,
                    }),
                );
        } else {
            if (campaign.length < 1) {
                showSnackbar({
                    message: 'Обязательное поле "Кампания"',
                    success: false,
                });
                return;
            }
            UserActionService.sendMessage({
                text: text,
                files: files,
                usersIds: usersId,
                countPush: countPush,
                campaignName: campaign,
                selectedUserIds: selectedUserIds,
                platform: platform,
            })
                .then((response) =>
                    showSnackbar({
                        message: `${response.message}`,
                        success: true,
                    }),
                )
                .catch(() =>
                    showSnackbar({
                        message: "Ошибка при отправке сообщения.",
                        success: false,
                    }),
                );
        }
    };

    return (
        <AppRoot>
            <View activePanel="main">
                <Panel id="main">
                    <PanelAbstract
                        onClick={() => {
                            navigate(`/adminPage`);
                        }}
                        path={`/adminPage`}
                    >
                        Админ-панель
                    </PanelAbstract>

                    <Group>
                        <FormItem
                            top="UserId"
                            bottom="Если нужно отправить только одному пользователю"
                        >
                            <Input
                                value={userIdText}
                                onChange={(e) => setUserIdText(e.target.value)}
                                placeholder="Введите UserId"
                                type="number"
                            />
                        </FormItem>
                        <FormItem
                            top="Текст сообщения"
                            bottom={
                                <Text
                                    style={{
                                        color:
                                            charCount > 800
                                                ? "#ff0e39"
                                                : undefined,
                                    }}
                                >
                                    {charCount} / 800
                                </Text>
                            }
                        >
                            <Textarea
                                value={text}
                                onChange={(e) => {
                                    setText(e.target.value);
                                    setCharCount(e.target.value.length);
                                }}
                                maxLength={800}
                                placeholder="Здесь введите сообщение"
                            />
                        </FormItem>
                        <FormItem top="Название кампании (для новой рассылки)">
                            <Input
                                value={campaign}
                                onChange={(e) => setCampaign(e.target.value)}
                                placeholder="Введите название кампании"
                                disabled={!!userIdText}
                            />
                        </FormItem>
                        <FormItem top="Существующие рекламные кампании (мультивыбор)">
                            <ChipsSelect
                                value={selectedCampaigns}
                                onChange={setSelectedCampaigns}
                                options={campaignOptions}
                                placeholder="Выберите кампании..."
                                closeAfterSelect={false}
                                allowClearButton
                                renderChip={(
                                    { value, label, ...rest },
                                    option,
                                ) => (
                                    <Chip value={value} {...rest}>
                                        {label}
                                    </Chip>
                                )}
                                renderOption={(props, option) => (
                                    <CustomSelectOption {...props}>
                                        {option.label}
                                    </CustomSelectOption>
                                )}
                                emptyText="Нет кампаний"
                                selectedBehavior="hide"
                                disabled={!!userIdText}
                            />
                        </FormItem>
                        <FormItem top="Файлы">
                            <File
                                before={<Icon28CheckCircleOutline />}
                                controlSize="m"
                                multiple
                                onChange={handleFileChange}
                                mode="secondary"
                            >
                                Прикрепить файл
                            </File>
                            <Spacing size={8} />
                            {files.length > 0 &&
                                files.map((file, idx) => (
                                    <SimpleCell
                                        key={idx}
                                        after={
                                            <IconButton
                                                onClick={() =>
                                                    handleDeleteFile(idx)
                                                }
                                            >
                                                <Icon24Cancel />
                                            </IconButton>
                                        }
                                        disabled
                                    >
                                        {file.name}
                                    </SimpleCell>
                                ))}
                        </FormItem>
                        <FormItem top="Кол-во пушей">
                            <Input
                                value={countPush}
                                type="number"
                                onChange={(e) => setCountPush(e.target.value)}
                                placeholder="Введите кол-во пушей"
                            />
                        </FormItem>
                        <Div>
                            <Button
                                size="l"
                                stretched
                                onClick={handleSendMessage}
                            >
                                Отправить
                            </Button>
                        </Div>
                    </Group>
                    {snackbar}
                    <Spacing size={24} />
                </Panel>
            </View>
        </AppRoot>
    );
}
