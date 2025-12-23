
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
    encrypted_account_key: string;
    encrypted_validation: string;
    encrypted_iv: string,
    salt: string;
    is_active: boolean;
    is_completed: boolean;
    created_at: string;
    last_login?: string;
    updated_at: string;
}


export interface Group {
    id: number;
    group_uid: string;
    group_name: string;
    group_type?: string | null;
    college_id?: number | null;
    encrypted_group_key: string;
    schedule_read_token?: string | null;
    schedule_write_token?: string | null;
    owner_account_id: number;
    description?: string | null;
    academic_year?: number | null;
    semester?: number | null;
    is_active: boolean;
    is_archived: boolean;
    max_students: number;
    settings?: string | null; // JSON string
    created_at: string | Date;
    updated_at: string | Date;
    archived_at?: string | Date | null;
}

export interface GroupStudent {
    id: number;
    group_id: number;
    account_id: number;
    student_uid: string;
    encrypted_grade_key: string;
    encrypted_schedule_read_key?: string | null;
    subgroup_id?: number | null;
    is_moderator: boolean;
    is_active: boolean;
    permissions?: string | null; // JSON string
    metadata?: string | null; // JSON string
    added_at: string | Date;
    removed_at?: string | Date | null;
}

export interface ConfirmTokenResponse {
    confirmed: boolean;
    token?: string;      // сессия токен, если confirmed = true
    message?: string;    // опциональное описание ошибки или статуса
}

export interface Invite {
    id: number;
    group_id: number;
    token: string;
    expires_at: string;
    created_at: string;
    current_uses: number;
    max_uses: number;
    is_active: boolean;
}