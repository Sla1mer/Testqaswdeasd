import React, { useEffect, useRef, useState } from "react";
import AIHelperService from "@/API/AIHelperService.js";
import "./style.css";
import { useNavigate } from "react-router-dom";
import { marked } from "marked";
import { Card, FormItem, Input, Panel, Text } from "@vkontakte/vkui";
import { useUser } from "@/abstract/UserContext.jsx";
import { PanelAbstract } from "@/shared/panel/panel.jsx";

export default function AIHelperPage() {
    const { userId, firstname, platform, loading } = useUser();

    const navigate = useNavigate();

    const [inputValue, setInputValue] = useState("");
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        const userMessage = {
            id: Date.now().toString(),
            text: inputValue,
            isUser: true,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInputValue("");
        setIsLoading(true);

        try {
            const requestData = {
                tg_id: userId,
                firstname: firstname,
                datetime: new Date().toISOString(),
                question: inputValue,
            };

            const data = await AIHelperService.sendQuestionToAI(requestData);

            const formattedResponse = marked.parse(data.output);

            const aiMessage = {
                id: Date.now().toString() + "-ai",
                text: formattedResponse,
                isUser: false,
                timestamp: new Date(),
                isHtml: true,
            };

            setMessages((prev) => [...prev, aiMessage]);
        } catch (error) {
            console.error("Ошибка:", error);
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now().toString() + "-error",
                    text: "Произошла ошибка при запросе к серверу",
                    isUser: false,
                    timestamp: new Date(),
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const renderMessageText = (text, isHtml) => {
        return isHtml ? (
            <div dangerouslySetInnerHTML={{ __html: text }} />
        ) : (
            <Text>{text}</Text>
        );
    };

    const inputRef = useRef(null);

    useEffect(() => {
        const links = document.querySelectorAll(".messages-area a");
        links.forEach((link) => {
            link.setAttribute("target", "_blank");
            link.setAttribute("rel", "noopener noreferrer");
        });
    }, [messages]);

    return (
        <Panel>
            <PanelAbstract
                onClick={() => {
                    navigate(`/`);
                }}
                path={`/`}
            >
                AI-помощник
            </PanelAbstract>

            <div className="chat-container ai-container">
                <div className="messages-area">
                    {messages.map((message) => (
                        <Card
                            key={message.id}
                            className={`message ${
                                message.isUser ? "user-message" : "ai-message"
                            }`}
                        >
                            <div
                                dangerouslySetInnerHTML={{
                                    __html: message.text,
                                }}
                            />

                            <Text className="message-time">
                                {message.timestamp.toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </Text>
                        </Card>
                    ))}
                    {isLoading && (
                        <Card className="loading-indicator">
                            <Text>Ищу информацию…</Text>
                        </Card>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSubmit} className="input-form">
                    <FormItem>
                        <Input
                            type="text"
                            placeholder={"Задайте вопрос"}
                            ref={inputRef}
                            style={{ padding: 0, marginLeft: "20px" }}
                            className="input-field"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onFocus={() => {
                                // Это "расшевеливает" layout и активирует hitbox кнопки
                                setTimeout(() => {
                                    window.scrollTo(
                                        0,
                                        document.body.scrollHeight,
                                    );
                                }, 1000);
                            }}
                        />
                    </FormItem>

                    <button
                        type="submit"
                        className="send-button"
                        disabled={isLoading}
                    >
                        <img src={"/images/send.png"} className="send-icon" />
                    </button>
                </form>
            </div>
        </Panel>
    );
}
