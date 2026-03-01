import { API_URL } from ".";

export async function checkSession(token) {
    const response = await fetch(`${API_URL}/session/check`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({token}),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}

export async function checkCode(platform, token, code, platform_user_id) {
    const response = await fetch(`${API_URL}/attempt/checkCode`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ platform, token, code, platform_user_id }),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}