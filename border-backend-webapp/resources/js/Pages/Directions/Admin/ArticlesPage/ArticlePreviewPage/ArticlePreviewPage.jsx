import React, { useEffect, useMemo, useState } from "react"
import { Panel, Div, Snackbar } from "@vkontakte/vkui"
import { useLocation, useParams, useNavigate } from "react-router-dom"
import ArticlesService from "@/API/ArticlesService.js"
import { useEditor, EditorContent } from "@tiptap/react"
import { StarterKit } from "@tiptap/starter-kit"
import { Image } from "@tiptap/extension-image"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { TextAlign } from "@tiptap/extension-text-align"
import { Typography } from "@tiptap/extension-typography"
import { Highlight } from "@tiptap/extension-highlight"
import { Subscript } from "@tiptap/extension-subscript"
import { Superscript } from "@tiptap/extension-superscript"
import { Selection } from "@tiptap/extensions"

// те же кастомные ноды и стили, что в SimpleEditor
import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension"
import "@/components/tiptap-node/blockquote-node/blockquote-node.scss"
import "@/components/tiptap-node/code-block-node/code-block-node.scss"
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss"
import "@/components/tiptap-node/list-node/list-node.scss"
import "@/components/tiptap-node/image-node/image-node.scss"
import "@/components/tiptap-node/heading-node/heading-node.scss"
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss"
import "@/components/tiptap-templates/simple/simple-editor.scss"
import {PanelAbstract} from "@/shared/panel/panel.jsx";

import "@/components/tiptap-templates/simple/simple-editor.scss"
import 'tiptap-extension-resizable-image/styles.css'
import {ResizableImage} from "tiptap-extension-resizable-image";



function parseContent(content) {
    if (!content) return { type: "doc", content: [] }
    if (typeof content === "string") {
        try { return JSON.parse(content) } catch { return { type: "doc", content: [] } }
    }
    return content
}

export default function ArticlePreviewPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { state } = useLocation()
    const [snack, setSnack] = useState(null)

    const initialJson = useMemo(() => parseContent(state?.article?.content), [state?.article?.content])

    const editor = useEditor({
        editable: false,
        content: initialJson,
        extensions: [
            StarterKit.configure({
                horizontalRule: false,
                link: {
                    openOnClick: false,
                    enableClickSelection: true,
                },
            }),
            HorizontalRule,
            TextAlign.configure({ types: ["heading", "paragraph"] }),
            TaskList,
            TaskItem.configure({ nested: true }),
            Highlight.configure({ multicolor: true }),
            Image,
            ResizableImage.configure({
                defaultWidth: 200,
                defaultHeight: 200,
            }),
            Typography,
            Superscript,
            Subscript,
            Selection,
        ],
    })

    useEffect(() => {
        let canceled = false
        ;(async () => {
            try {
                const res = await ArticlesService.getById(id)
                const data = res?.data ?? res
                if (!canceled) {
                    const json = parseContent(data?.content)
                    editor?.commands.setContent(json, false) // без записи в историю [2]
                }
            } catch {
                if (!canceled) setSnack(<Snackbar onClose={() => setSnack(null)}>Не удалось загрузить статью</Snackbar>)
            }
        })()
        return () => { canceled = true }
    }, [id, editor])

    const handleBack = () => {
        navigate(`/adminPage`);
    };

    return (
        <Panel>

            <PanelAbstract
                onClick={handleBack}
                state={{}}
                path={`/adminPage`}
            >
                {`Предпросмотр`}
            </PanelAbstract>

            <div className={"simple-editor-wrapper"}>
                <div style={{margin: "10px 10%"}}>
                    <EditorContent editor={editor} />
                </div>
            </div>
            {snack}
        </Panel>
    )
}
