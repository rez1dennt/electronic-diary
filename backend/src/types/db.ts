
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

// Определяем типы для результатов запросов
export interface DatabaseGroup {
    id: number;
    group_uid: string;
    encrypted_group_key: string;
    schedule_read_token: string | null;
    schedule_write_token: string | null;
    owner_id: number;
    created_at: string;
    is_active: number;
}

export interface DatabaseGroupStudent extends DatabaseGroup {
    group_id: number;
    account_id: number;
    student_uid: string;
    encrypted_grade_key: string;
    encrypted_schedule_read_key: string | null;
    temp_key: string | null;
    isModerator: number;
    can_set_grades: number;
    can_add_remove_students: number;
    can_add_remove_disciplines: number;
    can_make_notifications: number;
    added_at: string;
    subgroup_id: number | null;
}

export interface CountResult {
    count: number;
}