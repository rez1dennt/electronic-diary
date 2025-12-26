// responces/account.js
import { API_URL } from "./index.jsx";
import { RequestService } from "../services/requestService";

export async function createAccount(username, public_key, private_key, hash, salt, iv) {
    // Куки отправятся автоматически благодаря RequestService
    return RequestService.post(`${API_URL}/account/createAccount`, {
        public_key: public_key,
        username: username,
        private_key: private_key,
        hash: hash,
        salt: salt,
        iv: iv
    });
}

export async function getAllDataBySessionToken() {
    // Токен передается через куки
    return RequestService.post(`${API_URL}/account/getDataBySession`, {});
}