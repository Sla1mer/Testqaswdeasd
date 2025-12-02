import api from "@/API/api-axios-config.js";

export default class BanUsersService {
    static async checkIsBanned(user_platform_id) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.get(
                    `/api/checkIsBanned?user_platform_id=${user_platform_id}`,
                );
                return response.data; // Успешный ответ, возвращаем данные
            } catch (error) {
                attempt += 1;
                console.error(`Attempt ${attempt} failed: ${error.message}`);
                if (attempt >= 5) {
                    console.error("Max retries reached. Throwing error.");
                    throw error; // Превышен лимит попыток, выбрасываем ошибку
                }
                // Если не достигнут лимит попыток, можно добавить задержку перед повтором
                await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
            }
        }
    }

    static async removeBanUser(data) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.delete(`/api/removeBanUser`, {
                    data,
                    headers: {
                        "Content-Type": "application/json", // Указываем, что данные в формате JSON
                    },
                });

                return response; // Успешный ответ, возвращаем данные
            } catch (error) {
                attempt += 1;
                console.error(`Attempt ${attempt} failed: ${error.message}`);
                if (attempt >= 5) {
                    console.error("Max retries reached. Throwing error.");
                    throw error; // Превышен лимит попыток, выбрасываем ошибку
                }
                // Если не достигнут лимит попыток, можно добавить задержку перед повтором
                await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
            }
        }
    }

    static async getBanUsers() {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.get(`/api/getBanUsers`);
                return response.data; // Успешный ответ, возвращаем данные
            } catch (error) {
                attempt += 1;
                console.error(`Attempt ${attempt} failed: ${error.message}`);
                if (attempt >= 5) {
                    console.error("Max retries reached. Throwing error.");
                    throw error; // Превышен лимит попыток, выбрасываем ошибку
                }
                // Если не достигнут лимит попыток, можно добавить задержку перед повтором
                await new Promise((res) => setTimeout(res, 1000)); // Задержка 1 секунда
            }
        }
    }
}
