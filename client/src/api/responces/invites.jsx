
import { API_URL } from ".";
import { RequestService } from "../services/requestService";

export async function createInvite(group_uid, students, codeHash, salt) {
    return RequestService.post(`${API_URL}/invites/new`, {
            group_uid: group_uid,
            students: students,
            codeHash: codeHash,
            salt: salt
        });
}

// Проверить приглашение по токену и join_hash
export async function checkInvite(token, join_hash, codeHash) {
    return RequestService.post(`${API_URL}/invites/check`, {
            token: token,
            join_hash: join_hash,
            codeHash: codeHash,
        });
}