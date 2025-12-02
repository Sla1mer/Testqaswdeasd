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

// Регистрируем необходимые компоненты Chart.js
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
            text: "Ежедневная сводка по странам (уникальные IP)",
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
            title: { display: true, text: "Количество заходов" },
        },
    },
};

const colorMapByLabel = {
    Russia: "red",
    Belarus: "green",
    Poland: "blue",
    Lithuania: "orange",
    Germany: "purple",
    Georgia: "brown",
};

const backgroundColorMapByLabel = {
    Russia: "rgba(255,0,0,0.1)",
    Belarus: "rgba(0,255,0,0.1)",
    Poland: "rgba(0,0,255,0.1)",
    Lithuania: "rgba(255,165,0,0.1)",
    Germany: "rgba(128,0,128,0.1)",
    Georgia: "rgba(165,42,42,0.1)",
};

function ChartCountryPage() {
    const [country, setCountry] = useState(null);

    useEffect(() => {
        UserActionService.getCountryDailySummary().then((r) => {
            if (!(r instanceof Error)) {
                setCountry(r);
            }
        });
    }, []);

    if (country === null) {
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
        labels: country.labels,
        datasets: country.datasets.map((ds) => ({
            ...ds,
            borderColor: colorMapByLabel[ds.label] || "gray",
            backgroundColor:
                backgroundColorMapByLabel[ds.label] || "rgba(128,128,128,0.1)",
            tension: 0.2,
        })),
    };

    return (
        <div className={"chart-container"}>
            <Line style={{ height: "66vh" }} data={data} options={options} />
        </div>
    );
}

export default ChartCountryPage;
