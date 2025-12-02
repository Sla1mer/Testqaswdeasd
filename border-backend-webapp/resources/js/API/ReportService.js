import api from "@/API/api-axios-config.js";

export default class ReportService {
    static async getLast(borderCrossingId) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.get(
                    `/api/directions/borderCrossing/reports/last?borderCrossingId=${borderCrossingId}`,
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

    static async getAll(borderCrossingId, date = null) {
        let attempt = 0;

        let url = `/api/directions/borderCrossing/reports?borderCrossingId=${borderCrossingId}`;
        if (date) {
            url = url + `&date=${date}`;
        }

        while (attempt < 5) {
            try {
                const response = await api.get(url);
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

    static async getStatistic(borderCrossingId) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.get(
                    `/api/directions/borderCrossing/reports/statistic?borderCrossingId=${borderCrossingId}`,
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

    static async getStatisticGraph(borderCrossingId) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.get(
                    `/api/directions/borderCrossing/reports/statisticGraph?borderCrossingId=${borderCrossingId}`,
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

    static async createReport(data) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.post(
                    `/api/directions/borderCrossing/reports`,
                    data,
                );
                return response.data;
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

    static async predict(data) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.post(
                    `/api/directions/borderCrossing/reports/predict`,
                    data,
                );
                return response.data;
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

    static async sendMessage(data) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.post(`/api/send-message`, data);
                return response.data;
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

    static async deleteReport(data) {
        try {
            const response = await api.delete(
                `/api/directions/borderCrossing/reports`,
                {
                    data,
                    headers: {
                        "Content-Type": "application/json", // Указываем, что данные в формате JSON
                    },
                },
            );

            return response.data;
        } catch (error) {
            console.error(`Failed: ${error.message}`);
            throw error;
        }
    }
}
