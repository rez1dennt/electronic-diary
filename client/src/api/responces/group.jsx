import { API_URL } from ".";

export async function createGroup(
                account_uid,
                owner_student_uid,
                encrypted_group_key,
                encrypted_group_iv,
                group_data_iv,
                max_students,
                group_name = '',
                students,
                group_type = 'study') {
    const response = await fetch(`${API_URL}/group/createGroup`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            account_uid,
            owner_student_uid,
            encrypted_group_key,
            encrypted_group_iv,
            group_data_iv,
            max_students,
            group_name,
            students,
            group_type
        }),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.error}`);
    return response.json();
}

export async function getAllGroups(
                account_uid) {
    const response = await fetch(`${API_URL}/group/all`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            account_uid
        }),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}

export async function getGroupData(
                account_uid, group_uid) {
    const response = await fetch(`${API_URL}/group/getPublic`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            account_uid, group_uid
        }),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}

export async function getStudentsUid(
                account_uid, group_uid) {
    const response = await fetch(`${API_URL}/group/getStudentUid`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            account_uid, group_uid
        }),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}