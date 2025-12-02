import React from "react";
import { Route, Routes } from "react-router-dom";

import BorderCrossing from "@/Pages/BorderCrossing/BorderCrossing.jsx";
import Directions from "@/Pages/Directions/Directions.jsx";
import BorderCrossingInfo from "@/Pages/BorderCrossing/BorderCrossingInfo.jsx";
import AboutProject from "@/Pages/Directions/AboutProject/AboutProject.jsx";
import ShareApp from "@/Pages/Directions/ShareApp/ShareApp.jsx";
import Currency from "@/Pages/Directions/Currency/Currency.jsx";
import AdminSendMessagePage from "@/Pages/Directions/Admin/AdminSendMessagePage.jsx";
import PolicyComponent from "../../Policy/PolicyComponent.jsx";
import AIHelperPage from "@/Pages/Directions/AIHelperPage/AIHelperPage.jsx";
import AdminMainPage from "@/Pages/Directions/Admin/MainPage/AdminMainPage.jsx";
import InformationPage from "@/Pages/BorderCrossing/Information/InformationPage.jsx";
import CamerasPage from "@/Pages/BorderCrossing/Cameras/CamerasPage.jsx";
import CreateReportPage from "@/Pages/BorderCrossing/Reports/CreateReportPage.jsx";
import EventPage from "@/Pages/BorderCrossing/EventPage.jsx";
import ReportsPage from "@/Pages/BorderCrossing/Reports/ReportsPage.jsx";
import "./styles.css";
import ArticlePreviewPage from "@/Pages/Directions/Admin/ArticlesPage/ArticlePreviewPage/ArticlePreviewPage.jsx";
import ArticleEditPage from "@/Pages/Directions/Admin/ArticlesPage/ArticleEditPage/ArticleEditPage.jsx";
import ArticleCreatePage from "@/Pages/Directions/Admin/ArticlesPage/CreateArticlesPage/ArticleCreatePage.jsx";
import ArticleShowPage from "@/Pages/Directions/Article/ArticleShowPage.jsx";
import PredictPage from "@/Pages/Directions/Predict/PredictPage.jsx";
import PredictResultPage from "@/Pages/Directions/Predict/PredictResultPage.jsx";

export const AppRouting = () => {
    return (
        <Routes>
            <Route path="/" element={<Directions />} />
            <Route path="/predict" element={<PredictPage />} />
            <Route path="/resultPredict" element={<PredictResultPage />} />
            <Route path="/aiHelper" element={<AIHelperPage />} />
            <Route path="/policy" element={<PolicyComponent />} />
            <Route path="/currency" element={<Currency />} />
            {/*<Route path="/adminPage" element={<AdminPage />} />*/}
            <Route path="/adminPage" element={<AdminMainPage />} />
            <Route path="/sendMessagePage" element={<AdminSendMessagePage />} />
            {/*<Route path="/banUsers" element={<BanUsers />} />*/}
            <Route path="/aboutProject" element={<AboutProject />} />
            <Route path="/shareApp" element={<ShareApp />} />
            <Route path="/borderCrossing/:id" element={<BorderCrossing />} />
            <Route
                path="/borderCrossing/info/:id"
                element={<BorderCrossingInfo />}
            />
            <Route
                path="/borderCrossing/:id/info"
                element={<InformationPage />}
            />
            <Route
                path="/borderCrossing/:id/cameras"
                element={<CamerasPage />}
            />
            <Route
                path="/borderCrossing/:id/reports"
                element={<ReportsPage />}
            />
            <Route
                path="/borderCrossing/:id/reports/create"
                element={<CreateReportPage />}
            />
            <Route path="/borderCrossing/:id/events" element={<EventPage />} />
            <Route
                path="/articles/:id/preview"
                element={<ArticlePreviewPage />}
            />
            <Route path="/articles/:id/show" element={<ArticleShowPage />} />
            <Route path="/articles/:id/edit" element={<ArticleEditPage />} />
            <Route path="/articles/new" element={<ArticleCreatePage />} />
            {/*<Route path="/eventsAdmin" element={<EventAdminPage />} />*/}
        </Routes>
    );
};
