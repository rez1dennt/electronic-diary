-- ============================================
-- УЛУЧШЕННАЯ СХЕМА БАЗЫ ДАННЫХ ДЛЯ СИСТЕМЫ АУТЕНТИФИКАЦИИ И ЖУРНАЛА
-- MySQL ВЕРСИЯ (все ключи исправлены)
-- ============================================

-- 1. АККАУНТЫ
CREATE TABLE IF NOT EXISTS accounts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_uid VARCHAR(255) UNIQUE NOT NULL,
    hash TEXT NOT NULL,
    public_key TEXT NOT NULL,
    private_key TEXT NOT NULL,
    iv VARCHAR(255) NOT NULL,
    salt VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL DEFAULT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. НАСТРОЙКИ АККАУНТА
CREATE TABLE IF NOT EXISTS account_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL,
    show_animations BOOLEAN DEFAULT TRUE,
    theme VARCHAR(50) DEFAULT 'system',
    notification_new_grade BOOLEAN DEFAULT TRUE,
    notification_new_login BOOLEAN DEFAULT TRUE,
    notification_account_activity BOOLEAN DEFAULT TRUE,
    max_providers INT DEFAULT 3,
    language VARCHAR(10) DEFAULT 'ru',
    timezone VARCHAR(50) DEFAULT 'UTC',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE(account_id),
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 3. УВЕДОМЛЕНИЯ АККАУНТА
CREATE TABLE IF NOT EXISTS account_notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON,
    is_read BOOLEAN DEFAULT FALSE,
    is_important BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 4. ПРИВЯЗАННЫЕ OAuth ПРОВАЙДЕРЫ
CREATE TABLE IF NOT EXISTS account_providers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL,
    platform_name VARCHAR(100) NOT NULL,
    platform_user_id VARCHAR(255) NOT NULL,
    platform_access_token TEXT,
    platform_refresh_token TEXT,
    token_expires_at TIMESTAMP NULL DEFAULT NULL,
    platform_data JSON,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE(account_id, platform_name),
    UNIQUE(platform_name, platform_user_id),
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 5. СЕССИИ
CREATE TABLE IF NOT EXISTS sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    session_uid VARCHAR(255) UNIQUE NOT NULL,
    account_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 6. ПОПЫТКИ ВХОДА
CREATE TABLE IF NOT EXISTS login_attempts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT,
    token VARCHAR(255) UNIQUE NOT NULL,
    verification_code VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    provider_id INT,
    provider_name VARCHAR(100),
    session_id INT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES account_providers(id) ON DELETE SET NULL,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE SET NULL
);

-- 8. КОЛЛЕДЖИ/УЧРЕЖДЕНИЯ
CREATE TABLE IF NOT EXISTS colleges (
    id INT PRIMARY KEY AUTO_INCREMENT,
    college_uid VARCHAR(255) UNIQUE NOT NULL,
    college_name VARCHAR(255) NOT NULL,
    description TEXT,
    logo_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    bot_url VARCHAR(255) UNIQUE,
    api_key VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 9. ГРУППЫ/КЛАССЫ
CREATE TABLE IF NOT EXISTS `groups` (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_uid VARCHAR(255) UNIQUE NOT NULL,
    group_name VARCHAR(255),
    group_type VARCHAR(50),
    college_id INT,
    group_key_server TEXT NOT NULL,
    group_key_iv VARCHAR(255) NOT NULL,
    schedule_read_token VARCHAR(255) UNIQUE,
    schedule_write_token VARCHAR(255) UNIQUE,
    description TEXT,
    academic_year INT,
    semester INT,
    is_active BOOLEAN DEFAULT TRUE,
    is_archived BOOLEAN DEFAULT FALSE,
    max_students INT DEFAULT 1,
    settings JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    archived_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE SET NULL
);

-- 10. ИНВАЙТЫ В ГРУППЫ
CREATE TABLE IF NOT EXISTS invites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    salt VARCHAR(255) NOT NULL,
    code VARCHAR(100) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    current_uses INT DEFAULT 0, 
    max_uses INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE
);

-- 11. СВЯЗЬ ГРУППА-АККАУНТ
CREATE TABLE IF NOT EXISTS group_accounts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL,
    group_id INT NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    invitation_token VARCHAR(255) UNIQUE,
    invitation_expires_at TIMESTAMP NULL DEFAULT NULL,
    UNIQUE(account_id, group_id),
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE
);

-- 12. СТУДЕНТЫ В ГРУППАХ
CREATE TABLE IF NOT EXISTS group_students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    account_id INT,
    student_uid VARCHAR(255) NOT NULL,
    moderator_group_key TEXT NOT NULL,
    grade_key TEXT NOT NULL,
    moderator_grade_key TEXT NOT NULL,
    moderator_grade_iv VARCHAR(255) NOT NULL,
    schedule_read_key TEXT,
    schedule_write_key TEXT,
    allowed_students TEXT,
    join_hash TEXT,
    subgroup_id INT,
    is_moderator BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    permissions JSON,
    metadata JSON,
    status VARCHAR(50) DEFAULT 'EMPTY',
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    removed_at TIMESTAMP NULL DEFAULT NULL,
    UNIQUE(group_id, account_id),
    UNIQUE(group_id, student_uid),
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 13. ПОДГРУППЫ
CREATE TABLE IF NOT EXISTS subgroups (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    subgroup_uid VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(group_id, subgroup_uid),
    UNIQUE(group_id, name),
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE
);

-- 14. ПУБЛИЧНЫЕ ДИСЦИПЛИНЫ
CREATE TABLE IF NOT EXISTS public_disciplines (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    created_by INT,
    FOREIGN KEY (created_by) REFERENCES accounts(id) ON DELETE SET NULL
);

-- 15. ДИСЦИПЛИНЫ ГРУПП
CREATE TABLE IF NOT EXISTS group_disciplines (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    discipline_ref INT,
    discipline_uid VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    hours_total INT,
    hours_lecture INT,
    hours_practice INT,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE,
    FOREIGN KEY (discipline_ref) REFERENCES public_disciplines(id) ON DELETE SET NULL,
    UNIQUE(group_id, discipline_uid)
);

-- 16. ОЦЕНКИ
CREATE TABLE IF NOT EXISTS grades (
    id INT PRIMARY KEY AUTO_INCREMENT,
    grade_uid VARCHAR(255) UNIQUE NOT NULL,
    student_id INT NOT NULL,
    group_id INT NOT NULL,
    discipline_id INT NOT NULL,
    grade_value INT NOT NULL,
    grade_type INT NOT NULL,
    date DATE,
    created_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES group_students(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE,
    FOREIGN KEY (discipline_id) REFERENCES group_disciplines(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES group_students(id) ON DELETE SET NULL
);

-- 17. РАСПИСАНИЕ
CREATE TABLE IF NOT EXISTS schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    schedule_uid VARCHAR(255) UNIQUE NOT NULL,
    group_id INT NOT NULL,
    platform_name VARCHAR(100) NOT NULL,
    url TEXT,
    schedule_data JSON NOT NULL,
    schedule_template TEXT,
    version INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    sync_enabled BOOLEAN DEFAULT FALSE,
    last_sync_at TIMESTAMP NULL DEFAULT NULL,
    sync_error TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE
);

-- 18. ДОКУМЕНТЫ
CREATE TABLE IF NOT EXISTS group_documents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    document_uid VARCHAR(255) UNIQUE NOT NULL,
    student_id INT NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'draft',
    start_date DATE,
    end_date DATE,
    created_by INT NOT NULL,
    approved_by INT,
    approved_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES group_students(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES group_students(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES group_students(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS group_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    request_uid VARCHAR(255) UNIQUE NOT NULL,
    document_id INT,
    payload TEXT,
    request_type VARCHAR(50) NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES group_students(id) ON DELETE CASCADE,
    FOREIGN KEY (document_id) REFERENCES group_documents(id) ON DELETE CASCADE
);

-- 19. СОБЫТИЯ АУДИТА
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT,
    action_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id VARCHAR(255),
    details JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE SET NULL
);

-- 20. БЭКАП-КОДЫ
CREATE TABLE IF NOT EXISTS backup_codes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL,
    code_hash VARCHAR(255) NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMP NULL DEFAULT NULL,
    expires_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);


-- Индексы для ускорения выборки по внешним ключам и уникальным полям

-- accounts
CREATE INDEX idx_accounts_account_uid ON accounts(account_uid);

-- account_settings
CREATE INDEX idx_account_settings_account_id ON account_settings(account_id);

-- account_notifications
CREATE INDEX idx_account_notifications_account_id ON account_notifications(account_id);
CREATE INDEX idx_account_notifications_type ON account_notifications(type);

-- account_providers
CREATE INDEX idx_account_providers_account_id ON account_providers(account_id);
CREATE INDEX idx_account_providers_platform_name ON account_providers(platform_name);
CREATE INDEX idx_account_providers_platform_user_id ON account_providers(platform_user_id);

-- sessions
CREATE INDEX idx_sessions_account_id ON sessions(account_id);
CREATE INDEX idx_sessions_session_uid ON sessions(session_uid);

-- login_attempts
CREATE INDEX idx_login_attempts_account_id ON login_attempts(account_id);
CREATE INDEX idx_login_attempts_provider_id ON login_attempts(provider_id);
CREATE INDEX idx_login_attempts_session_id ON login_attempts(session_id);
CREATE INDEX idx_login_attempts_token ON login_attempts(token);

-- colleges
CREATE INDEX idx_colleges_college_uid ON colleges(college_uid);

-- groups
CREATE INDEX idx_groups_college_id ON `groups`(college_id);
CREATE INDEX idx_groups_group_uid ON `groups`(group_uid);

-- invites
CREATE INDEX idx_invites_group_id ON invites(group_id);
CREATE INDEX idx_invites_token ON invites(token);

-- group_accounts
CREATE INDEX idx_group_accounts_account_id ON group_accounts(account_id);
CREATE INDEX idx_group_accounts_group_id ON group_accounts(group_id);

-- group_students
CREATE INDEX idx_group_students_group_id ON group_students(group_id);
CREATE INDEX idx_group_students_account_id ON group_students(account_id);
CREATE INDEX idx_group_students_student_uid ON group_students(student_uid);

-- subgroups
CREATE INDEX idx_subgroups_group_id ON subgroups(group_id);

-- public_disciplines
CREATE INDEX idx_public_disciplines_created_by ON public_disciplines(created_by);

-- group_disciplines
CREATE INDEX idx_group_disciplines_group_id ON group_disciplines(group_id);
CREATE INDEX idx_group_disciplines_discipline_ref ON group_disciplines(discipline_ref);

-- grades
CREATE INDEX idx_grades_student_id ON grades(student_id);
CREATE INDEX idx_grades_group_id ON grades(group_id);
CREATE INDEX idx_grades_discipline_id ON grades(discipline_id);
CREATE INDEX idx_grades_created_by ON grades(created_by);

-- schedules
CREATE INDEX idx_schedules_group_id ON schedules(group_id);

-- group_documents
CREATE INDEX idx_group_documents_created_by ON group_documents(created_by);
CREATE INDEX idx_group_documents_approved_by ON group_documents(approved_by);

-- audit_logs
CREATE INDEX idx_audit_logs_account_id ON audit_logs(account_id);
CREATE INDEX idx_audit_logs_action_type ON audit_logs(action_type);

-- backup_codes
CREATE INDEX idx_backup_codes_account_id ON backup_codes(account_id);