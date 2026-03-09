import { API_URL } from ".";
import { RequestService } from "../services/requestService";

export async function getDocuments(group_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/documents/get`, {});
}

export async function newDocument(group_uid, student_uid, document_type, description, start_date, end_date) {
    return RequestService.post(`${API_URL}/group/${group_uid}/documents/new`, { student_uid, document_type, description, start_date, end_date });
}

export async function deleteDocument(group_uid, request_uid, document_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/documents/remove`, { request_uid, document_uid });
}

export async function approveDocument(group_uid, request_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/documents/approve`, { request_uid });
}

export async function changeDocument(group_uid, document_uid, start_date, end_date) {
    return RequestService.post(`${API_URL}/group/${group_uid}/documents/change`, { document_uid, start_date, end_date });
}