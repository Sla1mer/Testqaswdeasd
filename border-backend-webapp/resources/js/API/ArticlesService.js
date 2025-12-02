import api from "@/API/api-axios-config.js";

export default class ArticlesService {
    static async getAll() {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.get(`/api/articles/`);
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

    static async getById(id) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.get(`/api/articles/${id}`);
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

    static async showByDirectionId(id) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.get(
                    `/api/articles/showByDirectionId/${id}`,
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

    static async showByBorderCrossingId(id) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.get(
                    `/api/articles/showByBorderCrossingId/${id}`,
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

    static async createArticle(data) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.post(`/api/articles/`, data, {
                    headers: { "Content-Type": "application/json" },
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

    static async editArticle(data) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.put(`/api/articles/`, data, {
                    headers: { "Content-Type": "application/json" },
                });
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

    static async deleteArticle(data) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await api.delete(`/api/articles/`, {
                    data,
                    headers: {
                        "Content-Type": "application/json",
                    },
                });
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
