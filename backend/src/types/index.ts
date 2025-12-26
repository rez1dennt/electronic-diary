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
    refresh_expires_at?: Date;
    created_at: Date;
    last_activity?: Date;
    user_agent?: string | null;
    ip_address?: string | null;
    device_type?: string | null;
    device_os?: string | null;
    device_browser?: string | null;
    device_info?: string | null;
    location_country?: string | null;
    location_city?: string | null;
    is_active: boolean;
    logout_reason?: string | null;
    logout_at?: Date | null;
}

export interface Account {
    id: number;
    account_uid: string;
    hash: string;
    public_key: string;
    private_key: string;
    iv: string;
    salt: string;
    is_active: boolean;
    is_completed: boolean;
    created_at: string;
    last_login?: string | null;
    updated_at: string;
}

export interface AccountSettings {
    id: number;
    account_id: number;
    show_animations: boolean;
    theme: string;
    notification_new_grade: boolean;
    notification_new_login: boolean;
    notification_account_activity: boolean;
    max_providers: number;
    language: string;
    timezone: string;
    created_at: string;
    updated_at: string;
}

export interface AccountNotification {
    id: number;
    account_id: number;
    type: string;
    title: string;
    message: string;
    data?: string | null;
    is_read: boolean;
    is_important: boolean;
    expires_at?: string | null;
    created_at: string;
}

export interface AccountProvider {
    id: number;
    account_id: number;
    platform_name: string;
    platform_user_id: string;
    platform_access_token?: string | null;
    platform_refresh_token?: string | null;
    token_expires_at?: string | null;
    platform_data?: string | null;
    is_primary: boolean;
    created_at: string;
    updated_at: string;
}

export interface Group {
    id: number;
    group_uid: string;
    group_name?: string | null;
    group_type?: string | null;
    college_id?: number | null;
    
    // Измененные поля
    group_key_server: string;  // зашифровано SERVER_KEY
    group_key_iv: string;
    
    schedule_read_token?: string | null;
    schedule_write_token?: string | null;
    
    description?: string | null;
    academic_year?: number | null;
    semester?: number | null;
    is_active: boolean;
    is_archived: boolean;
    max_students: number;
    settings?: string | null;
    created_at: string | Date;
    updated_at: string | Date;
    archived_at?: string | Date | null;
}

export interface GroupAccount {
    id: number;
    account_id: number;
    group_id: number;
    joined_at: string;
    invitation_token?: string | null;
    invitation_expires_at?: string | null;
}

export interface GroupStudent {
    id: number;
    group_id: number;
    account_id?: number | null;
    student_uid: string;
    
    // Измененные поля
    moderator_grade_key: string;  // зашифровано group_key
    moderator_grade_iv: string;
    
    moderator_group_key: string;  // зашифровано public_key
    grade_key: string;           // зашифровано public_key
    
    schedule_read_key?: string | null;
    schedule_write_key?: string | null;
    
    allowedStudents?: string | null;
    joinHash?: string | null;
    subgroup_id?: number | null;
    
    is_moderator: boolean;
    is_active: boolean;
    permissions?: string | null;
    metadata?: string | null;
    status: string;
    added_at: string | Date;
    removed_at?: string | Date | null;
}

export interface Subgroup {
    id: number;
    group_id: number;
    subgroup_uid: string;
    name: string;
    description?: string | null;
    max_students?: number | null;
    settings?: string | null;  // Изменено: color -> settings
    is_active: boolean;
    created_at: string;
}

export interface Discipline {
    id: number;
    discipline_uid: string;
    name: string;
    code?: string | null;
    description?: string | null;
    category?: string | null;
    is_public: boolean;
    created_by?: number | null;
    created_at: string;
    updated_at: string;
}

export interface GroupDiscipline {
    id: number;
    group_id: number;
    discipline_id?: number | null;
    name: string;
    code?: string | null;
    teacher_account_id?: number | null;
    description?: string | null;
    hours_total?: number | null;
    hours_lecture?: number | null;
    hours_practice?: number | null;
    credits?: number | null;
    is_active: boolean;
    settings?: string | null;
}

export interface Grade {
    id: number;
    grade_uid: string;
    group_id: number;
    student_uid: string;
    discipline_ref: string;
    grade_value: string;
    grade_numeric?: number | null;
    grade_type: string;
    grade_date: string;
    lesson_date?: string | null;
    lesson_number?: number | null;
    max_score?: number | null;
    weight: number;
    encrypted_comment?: string | null;
    encrypted_details?: string | null;
    created_by: string;
    created_at: string;
    updated_at: string;
    is_finalized: boolean;
    finalized_at?: string | null;
}

export interface Schedule {
    id: number;
    schedule_uid: string;
    group_id: number;
    platform_name: string;
    url?: string | null;
    schedule_data: string;
    schedule_template?: string | null;
    version: number;
    is_active: boolean;
    sync_enabled: boolean;
    last_sync_at?: string | null;
    sync_error?: string | null;
    created_at: string;
    updated_at: string;
}

export interface GroupDocument {
    id: number;
    document_uid: string;
    group_id: number;
    document_type: string;
    title: string;
    description?: string | null;
    document_data: string;
    file_url?: string | null;
    file_size?: number | null;
    file_type?: string | null;
    status: string;
    start_date?: string | null;
    end_date?: string | null;
    created_by: number;
    approved_by?: number | null;
    approved_at?: string | null;
    rejection_reason?: string | null;
    metadata?: string | null;
    created_at: string;
    updated_at: string;
}

export interface AuditLog {
    id: number;
    account_id?: number | null;
    action_type: string;
    entity_type?: string | null;
    entity_id?: string | null;
    details?: string | null;
    ip_address?: string | null;
    user_agent?: string | null;
    created_at: string;
}

export interface BackupCode {
    id: number;
    account_id: number;
    code_hash: string;
    is_used: boolean;
    used_at?: string | null;
    expires_at?: string | null;
    created_at: string;
}

export interface College {
    id: number;
    college_uid: string;
    college_name: string;
    description?: string | null;
    logo_url?: string | null;
    is_active: boolean;
    bot_url?: string | null;
    api_key?: string | null;
    created_at: string;
    updated_at: string;
}

export interface Invite {
    id: number;
    group_id: number;
    token: string;
    salt: string;  // Добавлено
    expires_at: string;
    created_at: string;
    current_uses: number;
    max_uses: number;
    is_active: boolean;
}

export interface ConfirmTokenResponse {
    confirmed: boolean;
    token?: string;
    message?: string;
}

export interface LoginLog {
    id: number;
    account_id: number;
    login_method: string;
    provider_name?: string | null;
    attempt_id?: number | null;
    session_id?: number | null;
    success: boolean;
    ip_address?: string | null;
    user_agent?: string | null;
    device_info?: string | null;
    location_country?: string | null;
    location_city?: string | null;
    error_code?: string | null;
    error_message?: string | null;
    security_level?: string | null;
    created_at: string;
}