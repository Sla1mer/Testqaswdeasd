import { Button, Div } from "@vkontakte/vkui"

const actionsRow = {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
}

const actionsColMobile = `
  @media (max-width: 480px) {
    .article-actions {
      width: 100%;
      justify-content: stretch;
    }
    .article-actions > * {
      flex: 1 1 auto; /* растянуть кнопки на всю ширину */
    }
  }
`

export function ArticleCard({ article, onEdit, onDelete, onPreview }) {
    return (
        <Div style={{ border: "1px solid #e5e5e5", borderRadius: 8, margin: 12 }}>
            <style>{actionsColMobile}</style>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: 12, flexWrap: "wrap" }}>
                <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{article.name}</div>
                    <div style={{ fontSize: 12, color: "#667085" }}>
                        Тип: {article.type_name ?? article.type_id} • Переход: {article.crossing_name ?? article.border_crossing_id}
                    </div>
                </div>
                <div className="article-actions" style={actionsRow}>
                    <Button size="s" mode="tertiary" onClick={onPreview}>Предпросмотр</Button>
                    <Button size="s" mode="secondary" onClick={() => onEdit(article)}>Редактировать</Button>
                    <Button size="s" mode="destructive" onClick={() => onDelete(article.id)}>Удалить</Button>
                </div>
            </div>
        </Div>
    )
}
