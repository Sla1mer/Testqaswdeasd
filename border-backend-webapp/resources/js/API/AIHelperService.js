import axios from "axios";
import api from "@/API/api-axios-config.js";

export default class AIHelperService {
    static async sendQuestionToAI(object) {
        let attempt = 0;

        while (attempt < 5) {
            try {
                const response = await axios.post(
                    "https://n8n.conversationlab.ru/webhook/2d83bb3d-aefb-4166-a860-fea3df2f553a",
                    object,
                    {
                        headers: {
                            Authorization:
                                "ai 4b8493cf-cece-4387-9f2f-484b415b8f3b",
                        },
                    },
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
}
