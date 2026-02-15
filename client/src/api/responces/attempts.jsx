import { API_URL } from ".";

export async function checkAttempt(token) {
    const response = await fetch(`${API_URL}/attempt/checkAttempt`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({token}),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}

export async function createAttempt(platform) {
    const response = await fetch(`${API_URL}/attempt/new`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ platform }),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}