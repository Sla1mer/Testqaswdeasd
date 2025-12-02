import api from "@/API/api-axios-config.js";

export default class UserActionService {
    static async saveAction(data) {
        try {
            const response = await api.post(
                `/api/directions/userAction/saveAction`,
                data,
            );
            return response.data; // Успешный ответ, возвращаем данные
        } catch (error) {
            await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
        }
    }

    static async getUsersByAction(data) {
        try {
            const response = await api.post(
                `/api/directions/userAction/`,
                data,
            );
            return response.data; // Успешный ответ, возвращаем данные
        } catch (error) {
            await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
        }
    }

    static async getCountUniqueUser() {
        try {
            const response = await api.get(
                `/api/directions/userAction/getCountUniqueUser`,
            );
            return response.data; // Успешный ответ, возвращаем данные
        } catch (error) {
            await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
        }
    }

    static async getReportsCreatedLastWeek() {
        try {
            const response = await api.get(
                `/api/directions/userAction/getReportsCreatedLastWeek`,
            );
            return response.data; // Успешный ответ, возвращаем данные
        } catch (error) {
            await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
        }
    }

    static async getCountryDailySummary() {
        try {
            const response = await api.get(
                `/api/directions/userAction/getCountryDailySummary`,
            );
            return response.data; // Успешный ответ, возвращаем данные
        } catch (error) {
            await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
        }
    }

    static async getCountActionLastOfWeek() {
        try {
            const response = await api.get(
                `/api/directions/userAction/getCountActionLastOfWeek`,
            );
            return response.data; // Успешный ответ, возвращаем данные
        } catch (error) {
            await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
        }
    }

    // Новый метод для отправки сообщения с текстом и файлами
    static async sendMessage({
        text,
        files,
        usersIds,
        countPush,
        campaignName,
        selectedUserIds,
        platform,
    }) {
        if (text.length > 800) {
            throw new Error(
                "Текст сообщения превышает максимальный лимит в 256 символов.",
            );
        }

        const formData = new FormData();
        formData.append("text", text);
        formData.append("countPush", countPush);
        formData.append("platform", platform);
        formData.append("users_id", JSON.stringify(usersIds));
        formData.append("exclude_usersId", JSON.stringify(selectedUserIds));

        if (campaignName) formData.append("campaignName", campaignName);

        // Добавляем файлы в formData
        files.forEach((file, index) => {
            formData.append("files[]", file); // Используем files[] для массивов
        });

        console.log(usersIds);

        // usersIds.forEach((userId, index) => {
        //     formData.append("users_id[]", userId); // Используем files[] для массивов
        // })
        try {
            const response = await api.post(`/api/sendMessage`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data", // Указываем тип данных как multipart
                },
            });

            return response.data; // Возвращаем успешный ответ
        } catch (error) {
            console.error("Ошибка при отправке сообщения:", error);
            throw error; // Пробрасываем ошибку дальше
        }
    }
}
