
import { API_URL } from ".";

export async function createInvite(group_uid, students, session_token) {
    const response = await fetch(`${API_URL}/invites/new`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({group_uid, students, session_token}),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}

export async function checkInvite(group_uid, join_hash, account_uid) {
    const response = await fetch(`${API_URL}/invites/check`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({group_uid, join_hash, account_uid}),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}