import { API_URL } from ".";
import { RequestService } from "../services/requestService";


export async function getPublicDisciplines() {
    return RequestService.post(`${API_URL}/group/disciplines/public`, {});
}

export async function getGroupDisciplines(group_uid) {
    return RequestService.post(`${API_URL}/group/${group_uid}/disciplines/get`, {});
}

export async function addDisciplines(group_uid, disciplines) { // disciplines =[{public_id, name, description}]
    return RequestService.post(`${API_URL}/group/${group_uid}/disciplines/add`, { disciplines: disciplines });
}