import axios from "axios";
import { getAuthHeader } from "../abstract/platformAuth.js";

// Создаём экземпляр Axios
const api = axios.create({
    baseURL: process.env.APP_URL,
});

// Перехватчик запросов для добавления Authorization заголовка
api.interceptors.request.use(
    async (config) => {
        config.headers = config.headers || {};
        config.headers["Authorization"] = await getAuthHeader();
        return config;
    },
    (error) => Promise.reject(error),
);

export default api;
