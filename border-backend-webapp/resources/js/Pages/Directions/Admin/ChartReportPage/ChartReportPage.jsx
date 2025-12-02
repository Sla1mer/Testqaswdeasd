import React, { useEffect, useState } from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import UserActionService from "@/API/UserActionService.js";
import { ThreeDots } from "react-loader-spinner";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
);

const options = {
    responsive: true,
    plugins: {
        legend: { display: false },
        title: {
            display: true,
            text: "Кол-во отчетов о прохождении границы за последние 7 дней",
        },
    },
    scales: {
        y: { beginAtZero: true },
    },
};

function ChartReportPage() {
    const [report, setReport] = useState(null);

    useEffect(() => {
        UserActionService.getReportsCreatedLastWeek().then((r) => {
            if (!(r instanceof Error)) {
                setReport(r);
            }
        });
    }, []);

    if (report === null) {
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
        labels: report.labels,
        datasets: [
            {
                label: "Создано отчетов",
                data: report.data,
                backgroundColor: [
                    "rgba(75,192,192,0.7)",
                    "rgba(54,162,235,0.7)",
                    "rgba(255,206,86,0.7)",
                    "rgba(255,99,132,0.7)",
                    "rgba(153,102,255,0.7)",
                    "rgba(255,159,64,0.7)",
                    "rgba(201,203,207,0.7)",
                ],
                borderColor: [
                    "rgba(75,192,192,1)",
                    "rgba(54,162,235,1)",
                    "rgba(255,206,86,1)",
                    "rgba(255,99,132,1)",
                    "rgba(153,102,255,1)",
                    "rgba(255,159,64,1)",
                    "rgba(201,203,207,1)",
                ],
                borderWidth: 1,
            },
        ],
    };

    return (
        <div className="chart-container">
            <Bar data={data} options={options} />
        </div>
    );
}

export default ChartReportPage;
