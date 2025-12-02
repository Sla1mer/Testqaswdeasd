import React, { useEffect, useState } from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import UserActionService from "@/API/UserActionService.js";
import { ThreeDots } from "react-loader-spinner";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
);

const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: "bottom",
            labels: { font: { size: 10 } },
        },
        title: {
            display: true,
            text: "Кол-во действий по погран-переходам за последние 7 дней",
            font: { size: 12 },
        },
    },
    scales: {
        x: {
            title: { display: true, text: "Дата" },
            ticks: {
                autoSkip: true,
                maxTicksLimit: 4,
                font: { size: 10 },
            },
        },
        y: {
            beginAtZero: true,
            ticks: {
                stepSize: 50,
                font: { size: 10 },
            },
            title: { display: true, text: "Количество действий" },
        },
    },
};

const colorMapByLabel = {
    Чернышевское: "red",
    Советск: "green",
    "Каменный Лог": "blue",
    Бенякони: "orange",
    "Мамоново II": "purple",
    Багратионовск: "darkslateblue",
    Брест: "yellow",
    Грузия: "teal",
    "События (все переходы)":
        window.Telegram?.WebApp?.colorScheme === "dark" ? "#fff" : "#000",
};

const backgroundColorMapByLabel = {
    Чернышевское: "rgba(255,0,0,0.1)",
    Советск: "rgba(0,255,0,0.1)",
    "Каменный Лог": "rgba(0,0,255,0.1)",
    Бенякони: "rgba(255,165,0,0.1)",
    "Мамоново II": "rgba(128,0,128,0.1)",
    Багратионовск: "rgba(72,61,139,0.1)",
    Брест: "rgba(255,225,0,0.1)",
    Грузия: "rgba(0,128,128,0.1)",
    "События (все переходы)":
        window.Telegram?.WebApp?.colorScheme === "dark"
            ? "rgba(255,255,255,0.1)"
            : "rgba(0,0,0,0.1)",
};

function ChartActionPage() {
    const [actions, setActions] = useState(null);

    useEffect(() => {
        UserActionService.getCountActionLastOfWeek().then((r) => {
            if (!(r instanceof Error)) {
                setActions(r);
            }
        });
    }, []);

    if (actions === null) {
        return (
            <div className="loader-overlay">
                <ThreeDots
                    height="80"
                    width="80"
                    color="#007aff"
                    ariaLabel="loading"
                />
            </div>
        );
    }

    const data = {
        labels: actions.labels,
        datasets: actions.datasets.map((ds) => {
            console.log(ds.label); // Выводит label каждого набора данных в консоль
            return {
                ...ds,
                borderColor: colorMapByLabel[ds.label] || "gray",
                backgroundColor:
                    backgroundColorMapByLabel[ds.label] ||
                    "rgba(128,128,128,0.1)",
                tension: 0.2,
                borderDash:
                    ds.label === "События (все переходы)" ? [5, 5] : undefined,
            };
        }),
    };

    return (
        <div className={"chart-container"}>
            <Line style={{ height: "66vh" }} data={data} options={options} />
        </div>
    );
}

export default ChartActionPage;
