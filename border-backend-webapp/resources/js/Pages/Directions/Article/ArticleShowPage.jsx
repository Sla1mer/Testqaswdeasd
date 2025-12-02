import React, { useEffect, useState } from "react";
import { Flex, Group, Panel, Snackbar, Spinner, Title } from "@vkontakte/vkui";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ArticlesService from "@/API/ArticlesService.js";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TextAlign } from "@tiptap/extension-text-align";
import { Typography } from "@tiptap/extension-typography";
import { Highlight } from "@tiptap/extension-highlight";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { Selection } from "@tiptap/extensions";

// те же кастомные ноды и стили, что в SimpleEditor
import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension";
import "@/components/tiptap-node/blockquote-node/blockquote-node.scss";
import "@/components/tiptap-node/code-block-node/code-block-node.scss";
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss";
import "@/components/tiptap-node/list-node/list-node.scss";
import "@/components/tiptap-node/image-node/image-node.scss";
import "@/components/tiptap-node/heading-node/heading-node.scss";
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss";
import "@/components/tiptap-templates/simple/simple-editor.scss";
import { PanelAbstract } from "@/shared/panel/panel.jsx";
import "tiptap-extension-resizable-image/styles.css";
import { ResizableImage } from "tiptap-extension-resizable-image";

function parseContent(content) {
    if (!content) return { type: "doc", content: [] };
    if (typeof content === "string") {
        try {
            return JSON.parse(content);
        } catch {
            return { type: "doc", content: [] };
        }
    }
    return content;
}

export default function ArticleShowPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { state } = useLocation();
    const [snack, setSnack] = useState(null);
    const [article, setArticle] = useState(null);

    const editor = useEditor({
        editable: false,
        content: "Загрузка...",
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
    });

    useEffect(() => {
        let canceled = false;
        (async () => {
            try {
                const res = await ArticlesService.getById(id);
                const data = res?.data ?? res;
                setArticle(data);
                console.log(state);
                if (!canceled) {
                    const json = parseContent(data?.content);
                    editor?.commands.setContent(json, false); // без записи в историю [2]
                }
            } catch {
                if (!canceled)
                    setSnack(
                        <Snackbar onClose={() => setSnack(null)}>
                            Не удалось загрузить статью
                        </Snackbar>,
                    );
            }
        })();
        return () => {
            canceled = true;
        };
    }, [id, editor]);

    console.log(`${state.path}${state.direction.id}`);

    const backPath =
        state.path === "/borderCrossing/info/"
            ? `${state.path}${state.directionCrossing.id}`
            : `${state.path}${state.direction.id}`;

    const handleBack = () => {
        navigate(backPath, {
            state: {
                direction: state.direction,
                directionCrossing: state.directionCrossing,
            },
        });
    };

    return (
        <div>
            {article ? (
                <Panel>
                    <PanelAbstract
                        onClick={handleBack}
                        state={{
                            state: {
                                direction: state.direction,
                                directionCrossing: state.directionCrossing,
                            },
                        }}
                        path={backPath}
                    >
                        {article.name}
                    </PanelAbstract>

                    <Group
                        header={
                            <Title
                                level="2"
                                style={{
                                    padding: "12px 10%",
                                    textAlign: "center",
                                }}
                            >
                                {article.name}
                            </Title>
                        }
                    >
                        <div className={"simple-editor-wrapper"}>
                            <div style={{ margin: "10px 10%" }}>
                                <EditorContent editor={editor} />
                            </div>
                        </div>
                    </Group>
                    {snack}
                </Panel>
            ) : (
                <div className="loader-overlay">
                    <Flex
                        aria-busy={true}
                        aria-live="polite"
                        direction="column"
                        gap={32}
                        margin="auto"
                    >
                        <Spinner
                            style={{ color: "var(--vkui--color_text_primary)" }}
                            size="xl"
                            noColor={true}
                        />
                    </Flex>
                </div>
            )}
        </div>
    );
}
