import { API_URL } from ".";
import { RequestService } from "../services/requestService";

export async function createGroup(
    owner_student_uid,
    max_students,
    students,
    group_name = '',
    group_type = 'study'
) {
    return RequestService.post(`${API_URL}/group/createGroup`, {
        owner_student_uid,
        max_students,
        students,
        group_name,
        group_type
    });
}

export async function getAllGroups() {
    return RequestService.post(`${API_URL}/group/all`, {});
}

export async function getGroupList() {
    return RequestService.post(`${API_URL}/group/groups`, {});
}



export async function getGroupData(group_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/getPublic`, {});
}

export async function getStudentsUid(group_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/getStudentUid`, {});
}