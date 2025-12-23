-- ============================================
-- УЛУЧШЕННАЯ СХЕМА БАЗЫ ДАННЫХ ДЛЯ СИСТЕМЫ АУТЕНТИФИКАЦИИ И ЖУРНАЛА
-- ============================================

-- 1. АККАУНТЫ (основная таблица пользователей)
CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_uid TEXT UNIQUE NOT NULL,
    encrypted_account_key TEXT NOT NULL,
    encrypted_validation TEXT NOT NULL,
    encrypted_iv TEXT NOT NULL,
    salt TEXT NOT NULL,
    is_active BOOLEAN DEFAULT 1,
    is_completed BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. НАСТРОЙКИ АККАУНТА
CREATE TABLE IF NOT EXISTS account_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    show_animations BOOLEAN DEFAULT 1,
    theme TEXT DEFAULT 'system',
    notification_new_grade BOOLEAN DEFAULT 1,
    notification_new_login BOOLEAN DEFAULT 1,
    notification_account_activity BOOLEAN DEFAULT 1,
    max_providers INTEGER DEFAULT 3,
    language TEXT DEFAULT 'ru',
    timezone TEXT DEFAULT 'UTC',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(account_id),
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 3. УВЕДОМЛЕНИЯ АККАУНТА
CREATE TABLE IF NOT EXISTS account_notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    data TEXT,
    is_read BOOLEAN DEFAULT 0,
    is_important BOOLEAN DEFAULT 0,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 4. ПРИВЯЗАННЫЕ OAuth ПРОВАЙДЕРЫ
CREATE TABLE IF NOT EXISTS account_providers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    platform_name TEXT NOT NULL,
    platform_user_id TEXT NOT NULL,
    platform_access_token TEXT,
    platform_refresh_token TEXT,
    token_expires_at DATETIME,
    platform_data TEXT,
    is_primary BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(account_id, platform_name),
    UNIQUE(platform_name, platform_user_id),
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 5. СЕССИИ С ИСТОРИЕЙ ВХОДОВ
CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_uid TEXT UNIQUE NOT NULL,
    account_id INTEGER NOT NULL,
    token TEXT UNIQUE NOT NULL,
    refresh_token TEXT UNIQUE,
    token_type TEXT DEFAULT 'bearer',
    expires_at DATETIME NOT NULL,
    refresh_expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_agent TEXT,
    ip_address TEXT,
    device_type TEXT,
    device_os TEXT,
    device_browser TEXT,
    device_info TEXT,
    location_country TEXT,
    location_city TEXT,
    is_active BOOLEAN DEFAULT 1,
    logout_reason TEXT,
    logout_at DATETIME,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- ИНВАЙТЫ В ГРУППЫ
CREATE TABLE IF NOT EXISTS invites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    token TEXT UNIQUE NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    current_uses INTEGER DEFAULT 0, 
    max_uses INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT 1,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- 6. ПОПЫТКИ ВХОДА
CREATE TABLE IF NOT EXISTS login_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER,
    token TEXT UNIQUE NOT NULL,
    verification_code TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    provider_name TEXT,
    provider_id INTEGER,
    session_id INTEGER,
    ip_address TEXT,
    user_agent TEXT,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES account_providers(id) ON DELETE SET NULL,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE SET NULL
);

-- 7. ЛОГИ ВХОДОВ
CREATE TABLE IF NOT EXISTS login_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    login_method TEXT NOT NULL,
    provider_name TEXT,
    attempt_id INTEGER,
    session_id INTEGER,
    success BOOLEAN NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    device_info TEXT,
    location_country TEXT,
    location_city TEXT,
    error_code TEXT,
    error_message TEXT,
    security_level TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (attempt_id) REFERENCES login_attempts(id) ON DELETE SET NULL,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE SET NULL
);

-- 8. КОЛЛЕДЖИ/УЧРЕЖДЕНИЯ
CREATE TABLE IF NOT EXISTS colleges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    college_uid TEXT UNIQUE NOT NULL,
    college_name TEXT NOT NULL,
    description TEXT,
    logo_url TEXT,
    is_active BOOLEAN DEFAULT 1,
    bot_url TEXT UNIQUE,
    api_key TEXT UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 9. ГРУППЫ/КЛАССЫ
CREATE TABLE IF NOT EXISTS groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_uid TEXT UNIQUE NOT NULL,
    group_name TEXT,
    group_type TEXT,
    college_id INTEGER,

    encrypted_group_key TEXT NOT NULL,                  -- by owner_account_id
    encrypted_group_iv TEXT NOT NULL,                  -- by owner_account_id
    group_data_iv TEXT NOT NULL,                        -- global iv for group_key
    
    schedule_read_token TEXT UNIQUE,
    schedule_write_token TEXT UNIQUE,

    owner_student_uid TEXT,
    description TEXT,
    academic_year INTEGER,
    semester INTEGER,
    is_active BOOLEAN DEFAULT 1,
    is_archived BOOLEAN DEFAULT 0,
    max_students INTEGER DEFAULT 1,
    settings TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    archived_at DATETIME,
    FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE SET NULL
);

-- 10. СВЯЗЬ ГРУППА-АККАУНТ
CREATE TABLE IF NOT EXISTS group_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    group_id INTEGER NOT NULL,
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    invitation_token TEXT UNIQUE,
    invitation_expires_at DATETIME,
    UNIQUE(account_id, group_id),
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- 11. СТУДЕНТЫ В ГРУППАХ
CREATE TABLE IF NOT EXISTS group_students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    account_id INTEGER,
    student_uid TEXT NOT NULL,

    encrypted_group_key TEXT NOT NULL,                  -- by account_key
    encrypted_group_iv TEXT NOT NULL,

    encrypted_grade_key TEXT NOT NULL,                  -- by group_key
    encrypted_grade_iv TEXT NOT NULL,

    encrypted_schedule_read_key TEXT,
    encrypted_schedule_write_key TEXT,

    allowedStudents TEXT,

    joinHash TEXT,

    subgroup_id INTEGER,
    is_moderator BOOLEAN DEFAULT 0,
    is_active BOOLEAN DEFAULT 1,
    permissions TEXT,
    metadata TEXT,
    status TEXT DEFAULT "EMPTY",
    added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    removed_at DATETIME,
    UNIQUE(group_id, account_id),
    UNIQUE(group_id, student_uid),
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 12. ПОДГРУППЫ
CREATE TABLE IF NOT EXISTS subgroups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    subgroup_uid TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    max_students INTEGER,
    color TEXT,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(group_id, subgroup_uid),
    UNIQUE(group_id, name),
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- 13. ДИСЦИПЛИНЫ
CREATE TABLE IF NOT EXISTS disciplines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    discipline_uid TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    code TEXT,
    description TEXT,
    category TEXT,
    is_public BOOLEAN DEFAULT 1,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES accounts(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS group_disciplines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    discipline_id INTEGER,
    name TEXT NOT NULL,
    code TEXT,
    teacher_account_id INTEGER,
    description TEXT,
    hours_total INTEGER,
    hours_lecture INTEGER,
    hours_practice INTEGER,
    credits REAL,
    is_active BOOLEAN DEFAULT 1,
    settings TEXT,
    UNIQUE(group_id, name),
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (discipline_id) REFERENCES disciplines(id) ON DELETE SET NULL,
    FOREIGN KEY (teacher_account_id) REFERENCES accounts(id) ON DELETE SET NULL
);

-- 14. ОЦЕНКИ
CREATE TABLE IF NOT EXISTS grades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    grade_uid TEXT UNIQUE NOT NULL,
    group_id INTEGER NOT NULL,
    student_uid TEXT NOT NULL,
    discipline_ref TEXT NOT NULL,
    grade_value TEXT NOT NULL,
    grade_numeric REAL,
    grade_type TEXT DEFAULT 'regular',
    grade_date DATE NOT NULL,
    lesson_date DATE,
    lesson_number INTEGER,
    max_score REAL,
    weight REAL DEFAULT 1.0,
    encrypted_comment TEXT,
    encrypted_details TEXT,
    created_by TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_finalized BOOLEAN DEFAULT 0,
    finalized_at DATETIME,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- 15. РАСПИСАНИЕ
CREATE TABLE IF NOT EXISTS schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schedule_uid TEXT UNIQUE NOT NULL,
    group_id INTEGER NOT NULL,
    platform_name TEXT NOT NULL,
    url TEXT,
    schedule_data TEXT NOT NULL,
    schedule_template TEXT,
    version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT 1,
    sync_enabled BOOLEAN DEFAULT 0,
    last_sync_at DATETIME,
    sync_error TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- 16. ДОКУМЕНТЫ
CREATE TABLE IF NOT EXISTS group_documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_uid TEXT UNIQUE NOT NULL,
    group_id INTEGER NOT NULL,
    document_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    document_data TEXT NOT NULL,
    file_url TEXT,
    file_size INTEGER,
    file_type TEXT,
    status TEXT DEFAULT 'draft',
    start_date DATE,
    end_date DATE,
    created_by INTEGER NOT NULL,
    approved_by INTEGER,
    approved_at DATETIME,
    rejection_reason TEXT,
    metadata TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES accounts(id) ON DELETE SET NULL
);

-- 17. СОБЫТИЯ АУДИТА
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER,
    action_type TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    details TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE SET NULL
);

-- 18. БЭКАП-КОДЫ
CREATE TABLE IF NOT EXISTS backup_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    code_hash TEXT NOT NULL,
    is_used BOOLEAN DEFAULT 0,
    used_at DATETIME,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- ============================================
-- ИНДЕКСЫ
-- ============================================

-- Аккаунты
CREATE INDEX IF NOT EXISTS idx_accounts_uid ON accounts(account_uid);
CREATE INDEX IF NOT EXISTS idx_accounts_active ON accounts(is_active);

-- Настройки
CREATE INDEX IF NOT EXISTS idx_settings_account ON account_settings(account_id);

-- Уведомления
CREATE INDEX IF NOT EXISTS idx_notifications_account ON account_notifications(account_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON account_notifications(is_read);

-- OAuth провайдеры
CREATE INDEX IF NOT EXISTS idx_providers_account ON account_providers(account_id);
CREATE INDEX IF NOT EXISTS idx_providers_platform_user ON account_providers(platform_name, platform_user_id);

-- Сессии
CREATE INDEX IF NOT EXISTS idx_sessions_account ON sessions(account_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_active ON sessions(is_active);

-- Попытки входа
CREATE INDEX IF NOT EXISTS idx_login_attempts_account ON login_attempts(account_id);
CREATE INDEX IF NOT EXISTS idx_login_attempts_token ON login_attempts(token);

-- Логи входа
CREATE INDEX IF NOT EXISTS idx_login_logs_account ON login_logs(account_id);

-- Группы
CREATE INDEX IF NOT EXISTS idx_groups_uid ON groups(group_uid);
CREATE INDEX IF NOT EXISTS idx_groups_owner ON groups(owner_student_uid);

-- Студенты групп
CREATE INDEX IF NOT EXISTS idx_group_students_group ON group_students(group_id);
CREATE INDEX IF NOT EXISTS idx_group_students_account ON group_students(account_id);
CREATE INDEX IF NOT EXISTS idx_group_students_uid ON group_students(student_uid);

-- Оценки
CREATE INDEX IF NOT EXISTS idx_grades_group ON grades(group_id);
CREATE INDEX IF NOT EXISTS idx_grades_student ON grades(student_uid);
CREATE INDEX IF NOT EXISTS idx_grades_date ON grades(grade_date);

-- ============================================
-- ТРИГГЕРЫ
-- ============================================

-- Обновление updated_at в accounts
CREATE TRIGGER IF NOT EXISTS update_accounts_timestamp
AFTER UPDATE ON accounts
FOR EACH ROW
BEGIN
    UPDATE accounts SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Обновление last_activity в сессиях
CREATE TRIGGER IF NOT EXISTS update_session_activity
AFTER UPDATE ON sessions
FOR EACH ROW
WHEN NEW.is_active = 1
BEGIN
    UPDATE sessions SET last_activity = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Обновление updated_at в провайдерах
CREATE TRIGGER IF NOT EXISTS update_provider_timestamp
AFTER UPDATE ON account_providers
FOR EACH ROW
BEGIN
    UPDATE account_providers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Автоматическое создание настроек при создании аккаунта
CREATE TRIGGER IF NOT EXISTS create_account_settings
AFTER INSERT ON accounts
FOR EACH ROW
BEGIN
    INSERT INTO account_settings (account_id) VALUES (NEW.id);
END;

-- Обновление last_login при успешном входе
CREATE TRIGGER IF NOT EXISTS update_last_login
AFTER INSERT ON login_logs
FOR EACH ROW
WHEN NEW.success = 1
BEGIN
    UPDATE accounts SET last_login = CURRENT_TIMESTAMP WHERE id = NEW.account_id;
END;