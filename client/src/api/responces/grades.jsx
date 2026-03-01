import { API_URL } from ".";
import { RequestService } from "../services/requestService";


export async function newGrades(group_uid, discipline_uid, date, grades) {
    return RequestService.post(`${API_URL}/group/${group_uid}/grades/new`, { discipline_uid: discipline_uid, date: date, grades: grades });
}


export async function getGrades(group_uid, mode, date, start_date, end_date, discipline, page, per_page) {
    return RequestService.post(`${API_URL}/group/${group_uid}/grades/get`, { mode, date, start_date, end_date, discipline, page, per_page });
}