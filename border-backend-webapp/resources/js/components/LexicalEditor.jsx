// src/components/LexicalEditor.jsx
import React from "react";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { LexicalErrorBoundary } from "lexical/react/LexicalErrorBoundary";

const theme = {
    paragraph: "editor-paragraph",
    // добавьте свои классы для h1/h2, bold/italic и т.д.
};

function onError(error) {
    // Рекомендация Lexical: пробрасывать или логировать
    throw error;
}

export default function LexicalEditor({ value, onChange }) {
    const initialConfig = {
        namespace: "MyEditor",
        theme,
        onError,
        // Можно добавить editorState, чтобы загрузить существующий контент
    };

    return (
        <LexicalComposer initialConfig={initialConfig}>
            <div className="editor-shell">
                <RichTextPlugin
                    contentEditable={
                        <ContentEditable
                            className="editor-input"
                            aria-placeholder="Введите текст…"
                        />
                    }
                    placeholder={
                        <div className="editor-placeholder">Введите текст…</div>
                    }
                    ErrorBoundary={LexicalErrorBoundary}
                />
                <HistoryPlugin />
                <OnChangePlugin onChange={onChange} />
                {/* Ниже добавим тулбар и плагин изображений */}
            </div>
        </LexicalComposer>
    );
}
