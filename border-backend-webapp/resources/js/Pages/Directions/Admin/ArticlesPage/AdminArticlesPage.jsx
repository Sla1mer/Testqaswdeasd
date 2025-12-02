import React, { useEffect, useState } from "react";
import {
    Alert,
    Div,
    Panel,
    PanelHeader,
    PanelHeaderButton,
    Snackbar,
    Spacing,
} from "@vkontakte/vkui";
import { Icon28AddOutline } from "@vkontakte/icons";
import { useNavigate } from "react-router-dom";
import ArticlesTypeService from "@/API/ArticlesTypeService.js";
import ArticlesService from "@/API/ArticlesService.js";
import { ArticleCard } from "@/Pages/Directions/Admin/ArticlesPage/components/ArticleCard.jsx";
import DirectionService from "@/API/DirectionService.js";
import BorderCrossingService from "@/API/BorderCrossingService.js";

export default function AdminArticlesPage() {
    const [articles, setArticles] = useState([]);
    const [types, setTypes] = useState([]);
    const [crossings, setCrossings] = useState([]);
    const [countries, setCountries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snack, setSnack] = useState(null);
    const [confirmId, setConfirmId] = useState(null); // id для подтверждения
    const navigate = useNavigate();

    const showSnack = (message) =>
        setSnack(
            <Snackbar onClose={() => setSnack(null)} duration={3000}>
                {message}
            </Snackbar>,
        );

    useEffect(() => {
        let canceled = false;
        (async () => {
            try {
                const [typesRes, countriesRes, crossingsRes, articlesRes] =
                    await Promise.all([
                        ArticlesTypeService.getAll(),
                        DirectionService.listWithcountriesNames(),
                        BorderCrossingService.listWithCityNames(),
                        ArticlesService.getAll(),
                    ]);
                if (!canceled) {
                    setTypes(Array.isArray(typesRes) ? typesRes : []);
                    setCountries(
                        Array.isArray(countriesRes) ? countriesRes : [],
                    );
                    setCrossings(
                        Array.isArray(crossingsRes) ? crossingsRes : [],
                    );
                    setArticles(Array.isArray(articlesRes) ? articlesRes : []);
                }
            } catch {
                if (!canceled) showSnack("Ошибка загрузки данных");
            } finally {
                if (!canceled) setLoading(false);
            }
        })();
        return () => {
            canceled = true;
        };
    }, []);

    const goCreate = () =>
        navigate("/articles/new", { state: { types, crossings } });
    const startEdit = (article) => {
        navigate(`/articles/${article.id}/edit`, {
            state: { article, types, crossings },
        });
    };

    // Новый переход на предпросмотр (read-only)
    const goPreview = (article) => {
        // Передаём id и контент; на прямой заход страница сама догрузит по id
        navigate(`/articles/${article.id}/preview`, { state: { article } });
    };

    // Открыть подтверждение
    const requestDelete = (id) => setConfirmId(id);

    // Выполнить удаление после подтверждения
    const confirmDelete = async () => {
        const id = confirmId;
        setConfirmId(null);
        if (!id) return;
        try {
            await ArticlesService.deleteArticle({ id });
            setArticles((prev) => prev.filter((a) => a.id !== id));
            showSnack("Статья удалена");
        } catch {
            showSnack("Не удалось удалить");
        }
    };

    return (
        <Panel>
            <PanelHeader
                after={
                    <PanelHeaderButton aria-label="Создать" onClick={goCreate}>
                        <Icon28AddOutline />
                    </PanelHeaderButton>
                }
            >
                Статьи
            </PanelHeader>

            {loading ? (
                <Div>Загрузка…</Div>
            ) : (
                <>
                    {articles.length === 0 ? (
                        <Div>Нет статей</Div>
                    ) : (
                        articles.map((a) => (
                            <ArticleCard
                                key={a.id}
                                article={a}
                                onEdit={startEdit}
                                onDelete={() => requestDelete(a.id)}
                                onPreview={() => goPreview(a)} // новый проп
                            />
                        ))
                    )}
                    <Spacing size={8} />
                </>
            )}

            {snack}

            {confirmId != null && (
                <Alert
                    actions={[
                        {
                            title: "Отмена",
                            mode: "cancel",
                            autoclose: true,
                            action: () => setConfirmId(null),
                        },
                        {
                            title: "Удалить",
                            mode: "destructive",
                            autoclose: true,
                            action: confirmDelete,
                        },
                    ]}
                    actionsLayout="horizontal"
                    onClose={() => setConfirmId(null)}
                    title="Удалить статью?"
                    description="Действие необратимо. Подтвердите удаление."
                />
            )}
        </Panel>
    );
}
