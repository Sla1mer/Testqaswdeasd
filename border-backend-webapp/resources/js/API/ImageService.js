import api from "@/API/api-axios-config.js";

export default class ImageService {
    static async upload(file) {
        const form = new FormData()
        form.append("image", file)

        let res
        try {
            res = await api.post("/api/uploads/", form, {
                withCredentials: true,
            })
            return res.data;
        } catch (err) {
            const status = err?.response?.status
            const text = err?.response?.data ?? err?.message
            throw new Error(`Upload failed: ${status ?? ""} ${text ?? ""}`)
        }
    }
}
