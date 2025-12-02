import React, { useEffect, useMemo, useState } from "react"
import {
    Panel, PanelHeader, Group, Header, FormItem, FormLayoutGroup, Input, Select, Button, Div, Snackbar,
} from "@vkontakte/vkui"
import { useLocation, useNavigate, useParams } from "react-router-dom"

import ArticlesService from "@/API/ArticlesService.js"
import ArticlesTypeService from "@/API/ArticlesTypeService.js"
import BorderCrossingService from "@/API/BorderCrossingService.js"
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor"
import {PanelAbstract} from "@/shared/panel/panel.jsx"; // ваш компонент
import 'tiptap-extension-resizable-image/styles.css'

function toJSON(content) {
    if (!content) return { type: "doc", content: [] }
    if (typeof content === "string") {
        try { return JSON.parse(content) } catch { return { type: "doc", content: [] } }
    }
    return content
}

export default function ArticleEditPage() {
    const { id } = useParams()
    const { state } = useLocation()
    const navigate = useNavigate()

    const [article, setArticle] = useState(state?.article ?? null)
    const [types, setTypes] = useState(state?.types ?? [])
    const [crossings, setCrossings] = useState(state?.crossings ?? [])

    const [name, setName] = useState(state?.article?.name ?? "")
    const [typeArticle, setTypeArticle] = useState(state?.article?.type_article_id ?? state?.article?.type_id ?? "")
    const [borderCrossingId, setBorderCrossingId] = useState(state?.article?.border_crossing_id ?? "")

    const [docJSON, setDocJSON] = useState(null)
    const [snack, setSnack] = useState(null)
    const [saving, setSaving] = useState(false)

    const showSnack = (t) => setSnack(<Snackbar onClose={() => setSnack(null)}>{t}</Snackbar>)

    // Догрузка при прямом заходе
    useEffect(() => {
        let canceled = false
        ;(async () => {
            try {
                const res = await ArticlesService.getById(id)
                const data = res?.data ?? res
                if (!canceled) {
                    setArticle(data)
                    setName(data?.name ?? "")
                    setTypeArticle(data?.type_article_id ?? data?.type_id ?? "")
                    setBorderCrossingId(data?.border_crossing_id ?? "")
                    setDocJSON(toJSON(data?.content))
                }
                if (!state?.types) {
                    const t = await ArticlesTypeService.getAll()
                    if (!canceled) setTypes(Array.isArray(t) ? t : [])
                }
                if (!state?.crossings) {
                    const c = await BorderCrossingService.listWithCityNames()
                    if (!canceled) setCrossings(Array.isArray(c) ? c : [])
                }
            } catch {
                if (!canceled) showSnack("Не удалось загрузить данные")
            }
        })()
        return () => { canceled = true }
    }, [id, state])

    // Сохранение
    const save = async (e) => {
        e?.preventDefault?.()
        setSaving(true)
        try {
            const payload = {
                id: Number(id),
                content: JSON.stringify(docJSON),
            }
            await ArticlesService.editArticle(payload)
            showSnack("Сохранено")
            navigate(-1)
        } catch {
            showSnack("Не удалось сохранить")
        } finally {
            setSaving(false)
        }
    }

    const handleBack = () => {
        navigate(`/adminPage`);
    };


    return (
        <Panel>
            <PanelHeader>Редактирование</PanelHeader>

            <PanelAbstract
                onClick={handleBack}
                state={{}}
                path={`/adminPage`}
            >
                {`Редактирование`}
            </PanelAbstract>

            <Group header={<Header mode="primary">{name || "Статья"}</Header>}>

                <form onSubmit={save}>
                    <FormItem top="Контент">
                        <Div mode="plain">
                            {docJSON && (
                                <SimpleEditor onChangeJSON={setDocJSON} initialContent={docJSON} />
                            )}
                        </Div>
                    </FormItem>

                    <Div>
                        <Button size="m" type="submit" loading={saving}>Сохранить</Button>
                    </Div>
                </form>
            </Group>

            {snack}
        </Panel>
    )
}
