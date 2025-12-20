
export interface LoginAttempt {
    id: number;
    account_id: number | null;
    token: string;
    verification_code: string;
    status: "pending" | "confirmed";
    provider_name: string;
    provider_id?: number;
    session_id?: number;
    ip_address?: string;
    user_agent?: string;
    expires_at: string;
    created_at: string;
}

export interface Session {
    id: number;
    session_uid: string;
    account_id: number;
    token: string;
    refresh_token: string | null;
    token_type: string;
    expires_at: Date;
    created_at: Date;
}

export interface Account {
    id: number;
    account_uid: string;
    username: string;
    encrypted_account_key: string;
    encrypted_validation: string;
    salt: string;
    is_active: boolean;
    is_completed: boolean;
    created_at: string;
    last_login?: string;
    updated_at: string;
}


export interface ConfirmTokenResponse {
    confirmed: boolean;
    token?: string;      // сессия токен, если confirmed = true
    message?: string;    // опциональное описание ошибки или статуса
}