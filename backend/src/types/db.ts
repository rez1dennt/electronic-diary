
export interface Account {
    id: number;
    account_uid: string;
    email: string;
    password_hash: string;
    encrypted_account_key: string;
    salt: string;
    created_at: string;
    last_login: string | null;
    is_active: number; // SQLite хранит как 0/1
}

export interface AccountSettings {
    id: number;
    account_id: number;
    show_animations: number;
    theme: string;
    notification_new_grade: number;
}