import axios from "axios";
import api from "@/API/api-axios-config.js";

export default class TGPushService {
    static async getTGPush(data) {
        try {
            const response = await api.get(`/api/tgPush/`);
            return response.data; // Успешный ответ, возвращаем данные
        } catch (error) {
            await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
        }
    }
}
