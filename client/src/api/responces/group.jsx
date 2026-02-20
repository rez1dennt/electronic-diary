import { API_URL } from ".";
import { RequestService } from "../services/requestService";

export async function createGroup(payload) {
    return RequestService.post(`${API_URL}/group/new`, payload);
}



// export async function getAllGroups() {
//     return RequestService.post(`${API_URL}/group/all`, {});
// }

export async function getGroupList() {
    return RequestService.post(`${API_URL}/group/get`, {});
}

export async function checkInGroup(group_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/check`, {});
}

export async function getGroupData(group_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/getPublic`, {});
}

export async function getAllStudents(group_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/getStudents`, {});
}

export async function getStudentsUid(group_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/getStudentUid`, {});
}