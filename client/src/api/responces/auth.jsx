
import { API_URL } from ".";

export async function checkSession(token, platform) {
    const response = await fetch(`${API_URL}/auth/checkSession`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({token, platform}),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}


export async function checkSessionCode(platform, token, code, platform_user_id) {
    const response = await fetch(`${API_URL}/auth/checkSession`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({token, platform, code, platform_user_id}),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}

export async function checkConfirmedLogin(token) {
    const response = await fetch(`${API_URL}/attempts/checkConfirm`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({token}),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}