import React, { useEffect, useState } from "react";
import {
    Button,
    Div,
    FormItem,
    FormLayoutGroup,
    Group,
    Header,
    Input,
    Panel,
    Select,
    Snackbar,
} from "@vkontakte/vkui";
import { useLocation, useNavigate } from "react-router-dom";

import ArticlesService from "@/API/ArticlesService.js";
import ArticlesTypeService from "@/API/ArticlesTypeService.js";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import { PanelAbstract } from "@/shared/panel/panel.jsx";
import "tiptap-extension-resizable-image/styles.css";
import DirectionService from "@/API/DirectionService.js";
import BorderCrossingService from "@/API/BorderCrossingService.js";

const EMPTY_DOC = { type: "doc", content: [] };

export default function ArticleCreatePage() {
    const { state } = useLocation();
    const navigate = useNavigate();

    const [types, setTypes] = useState(state?.types ?? []);
    const [crossings, setCrossings] = useState(state?.crossings ?? []);
    const [countries, setCountries] = useState(state?.countries ?? []);

    const [name, setName] = useState("");
    const [typeArticle, setTypeArticle] = useState("");
    const [borderCrossingId, setBorderCrossingId] = useState("");
    const [docJSON, setDocJSON] = useState(EMPTY_DOC);

    const [snack, setSnack] = useState(null);
    const [saving, setSaving] = useState(false);
    const showSnack = (t) =>
        setSnack(<Snackbar onClose={() => setSnack(null)}>{t}</Snackbar>);

    // Догружаем справочники при прямом заходе
    useEffect(() => {
        let canceled = false;
        (async () => {
            try {
                if (!state?.types) {
                    const t = await ArticlesTypeService.getAll();
                    if (!canceled) setTypes(Array.isArray(t) ? t : []);
                }
                if (!state?.crossings) {
                    const c = await BorderCrossingService.listWithCityNames();
                    if (!canceled) setCrossings(Array.isArray(c) ? c : []);
                }
                if (!state?.countries) {
                    const c = await DirectionService.listWithcountriesNames();
                    if (!canceled) setCountries(Array.isArray(c) ? c : []);
                }
            } catch {
                if (!canceled) showSnack("Не удалось загрузить справочники");
            }
        })();
        return () => {
            canceled = true;
        };
    }, [state]);

    const countryOptions = (countries ?? []).map((country) => ({
        label: `Страна: ${country.name}`,
        value: `direction_${country.id}`,
    }));
    const crossingOptions = (crossings ?? []).map((crossing) => ({
        label: `Переход: ${crossing.name}`,
        value: `bordercrossing_${crossing.id}`,
    }));
    const selectorOptions = [...countryOptions, ...crossingOptions];
    const [directionOrCrossing, setDirectionOrCrossing] = useState("");

    const save = async (e) => {
        e?.preventDefault?.();
        if (!name || !typeArticle || !directionOrCrossing) {
            showSnack("Заполните все поля");
            return;
        }
        setSaving(true);
        try {
            let direction_id = null;
            let bordercrossing_id = null;
            const [type, id] = directionOrCrossing.split("_");
            if (type === "direction") {
                direction_id = Number(id);
            } else if (type === "bordercrossing") {
                bordercrossing_id = Number(id);
            }

            const payload = {
                direction_id,
                bordercrossing_id,
                name,
                content: JSON.stringify(docJSON),
                typeArticle: Number(typeArticle),
            };
            await ArticlesService.createArticle(payload);
            showSnack("Статья создана");
            navigate("/adminPage");
        } catch {
            showSnack("Не удалось создать");
        } finally {
            setSaving(false);
        }
    };

    const handleBack = () => {
        navigate(`/adminPage`);
    };

    return (
        <Panel>
            <PanelAbstract onClick={handleBack} state={{}} path={`/adminPage`}>
                {`Новая статья`}
            </PanelAbstract>

            <Group header={<Header mode="primary">Параметры</Header>}>
                <form onSubmit={save}>
                    <FormLayoutGroup mode="horizontal">
                        <FormItem top="Название">
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Введите название"
                                required
                            />
                        </FormItem>
                    </FormLayoutGroup>

                    <FormLayoutGroup mode="horizontal">
                        <FormItem top="Страна / переход">
                            <Select
                                value={directionOrCrossing}
                                onChange={(e) =>
                                    setDirectionOrCrossing(e.target.value)
                                }
                                placeholder="Выберите пограничный переход или страну"
                                options={selectorOptions}
                                required
                            />
                        </FormItem>

                        <FormItem top="Тип статьи">
                            <Select
                                value={String(typeArticle)}
                                onChange={(e) => setTypeArticle(e.target.value)}
                                placeholder="Выберите тип"
                                options={types.map((t) => ({
                                    label: t.name,
                                    value: String(t.id),
                                }))}
                                required
                            />
                        </FormItem>
                    </FormLayoutGroup>

                    <Group header={<Header mode="secondary">Контент</Header>}>
                        <FormItem top="Текст">
                            <Div mode="plain">
                                <SimpleEditor
                                    onChangeJSON={setDocJSON}
                                    initialContent={EMPTY_DOC}
                                />
                            </Div>
                        </FormItem>
                    </Group>

                    <Div>
                        <Button size="m" type="submit" loading={saving}>
                            Создать
                        </Button>
                    </Div>
                </form>
            </Group>
            {snack}
        </Panel>
    );
}
