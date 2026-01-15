-- ============================================
-- УЛУЧШЕННАЯ СХЕМА БАЗЫ ДАННЫХ ДЛЯ СИСТЕМЫ АУТЕНТИФИКАЦИИ И ЖУРНАЛА
-- MySQL ВЕРСИЯ
-- ============================================

-- 1. АККАУНТЫ (основная таблица пользователей)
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

-- 5. СЕССИИ С ИСТОРИЕЙ ВХОДОВ
CREATE TABLE IF NOT EXISTS sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    session_uid VARCHAR(255) UNIQUE NOT NULL,
    account_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255) UNIQUE,
    token_type VARCHAR(50) DEFAULT 'bearer',
    expires_at TIMESTAMP NOT NULL,
    refresh_expires_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_agent TEXT,
    ip_address VARCHAR(45),
    device_type VARCHAR(50),
    device_os VARCHAR(100),
    device_browser VARCHAR(100),
    device_info TEXT,
    location_country VARCHAR(100),
    location_city VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    logout_reason VARCHAR(255),
    logout_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- 6. ПОПЫТКИ ВХОДА
CREATE TABLE IF NOT EXISTS login_attempts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT,
    token VARCHAR(255) UNIQUE NOT NULL,
    verification_code VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    provider_name VARCHAR(100),
    provider_id INT,
    session_id INT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES account_providers(id) ON DELETE SET NULL,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE SET NULL
);

-- 7. ЛОГИ ВХОДОВ
CREATE TABLE IF NOT EXISTS login_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL,
    login_method VARCHAR(50) NOT NULL,
    provider_name VARCHAR(100),
    attempt_id INT,
    session_id INT,
    success BOOLEAN NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    device_info TEXT,
    location_country VARCHAR(100),
    location_city VARCHAR(100),
    error_code VARCHAR(100),
    error_message TEXT,
    security_level VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (attempt_id) REFERENCES login_attempts(id) ON DELETE SET NULL,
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

-- 9. ГРУППЫ/КЛАССЫ (groups - ключевое слово, но MySQL позволяет использовать с обратными кавычками)
CREATE TABLE IF NOT EXISTS `groups` (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_uid VARCHAR(255) UNIQUE NOT NULL,
    group_name VARCHAR(255),
    group_type VARCHAR(50),
    college_id INT,

    group_key_server TEXT NOT NULL,                  -- by SERVER_KEY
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

-- ИНВАЙТЫ В ГРУППЫ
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

-- 10. СВЯЗЬ ГРУППА-АККАУНТ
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

-- 11. СТУДЕНТЫ В ГРУППАХ
CREATE TABLE IF NOT EXISTS group_students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    account_id INT,
    student_uid VARCHAR(255) NOT NULL,

    moderator_group_key TEXT NOT NULL,                  -- by public_key
    grade_key TEXT NOT NULL,                  -- by public_key

    moderator_grade_key TEXT NOT NULL,                  -- by group_key
    moderator_grade_iv VARCHAR(255) NOT NULL,

    schedule_read_key TEXT,
    schedule_write_key TEXT,

    allowedStudents TEXT,

    joinHash TEXT,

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

-- 12. ПОДГРУППЫ
CREATE TABLE IF NOT EXISTS subgroups (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    subgroup_uid VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    max_students INT,
    settings JSON,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(group_id, subgroup_uid),
    UNIQUE(group_id, name),
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE
);

-- 13. ДИСЦИПЛИНЫ
CREATE TABLE IF NOT EXISTS disciplines (
    id INT PRIMARY KEY AUTO_INCREMENT,
    discipline_uid VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(100),
    description TEXT,
    category VARCHAR(100),
    is_public BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES accounts(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS group_disciplines (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    discipline_id INT,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(100),
    teacher_account_id INT,
    description TEXT,
    hours_total INT,
    hours_lecture INT,
    hours_practice INT,
    credits DECIMAL(5,2),
    is_active BOOLEAN DEFAULT TRUE,
    settings JSON,
    UNIQUE(group_id, name),
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE,
    FOREIGN KEY (discipline_id) REFERENCES disciplines(id) ON DELETE SET NULL,
    FOREIGN KEY (teacher_account_id) REFERENCES accounts(id) ON DELETE SET NULL
);

-- 14. ОЦЕНКИ
CREATE TABLE IF NOT EXISTS grades (
    id INT PRIMARY KEY AUTO_INCREMENT,
    grade_uid VARCHAR(255) UNIQUE NOT NULL,
    group_id INT NOT NULL,
    student_uid VARCHAR(255) NOT NULL,
    discipline_ref VARCHAR(255) NOT NULL,
    grade_value VARCHAR(50) NOT NULL,
    grade_numeric DECIMAL(5,2),
    grade_type VARCHAR(50) DEFAULT 'regular',
    grade_date DATE NOT NULL,
    lesson_date DATE,
    lesson_number INT,
    max_score DECIMAL(5,2),
    weight DECIMAL(3,2) DEFAULT 1.0,
    encrypted_comment TEXT,
    encrypted_details TEXT,
    created_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_finalized BOOLEAN DEFAULT FALSE,
    finalized_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE
);

-- 15. РАСПИСАНИЕ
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

-- 16. ДОКУМЕНТЫ
CREATE TABLE IF NOT EXISTS group_documents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    document_uid VARCHAR(255) UNIQUE NOT NULL,
    group_id INT NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    document_data JSON NOT NULL,
    file_url TEXT,
    file_size INT,
    file_type VARCHAR(100),
    status VARCHAR(50) DEFAULT 'draft',
    start_date DATE,
    end_date DATE,
    created_by INT NOT NULL,
    approved_by INT,
    approved_at TIMESTAMP NULL DEFAULT NULL,
    rejection_reason TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES accounts(id) ON DELETE SET NULL
);

-- 17. СОБЫТИЯ АУДИТА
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

-- 18. БЭКАП-КОДЫ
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

-- ============================================
-- ИНДЕКСЫ
-- ============================================

-- Аккаунты
CREATE INDEX idx_accounts_uid ON accounts(account_uid);
CREATE INDEX idx_accounts_active ON accounts(is_active);

-- Настройки
CREATE INDEX idx_settings_account ON account_settings(account_id);

-- Уведомления
CREATE INDEX idx_notifications_account ON account_notifications(account_id);
CREATE INDEX idx_notifications_read ON account_notifications(is_read);

-- OAuth провайдеры
CREATE INDEX idx_providers_account ON account_providers(account_id);
CREATE INDEX idx_providers_platform_user ON account_providers(platform_name, platform_user_id);

-- Сессии
CREATE INDEX idx_sessions_account ON sessions(account_id);
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_active ON sessions(is_active);

-- Попытки входа
CREATE INDEX idx_login_attempts_account ON login_attempts(account_id);
CREATE INDEX idx_login_attempts_token ON login_attempts(token);

-- Логи входа
CREATE INDEX idx_login_logs_account ON login_logs(account_id);

-- Группы (используем обратные кавычки для ключевого слова)
CREATE INDEX idx_groups_uid ON `groups`(group_uid);
CREATE INDEX idx_groups_college ON `groups`(college_id);

-- Инвайты
CREATE INDEX idx_invites_group ON invites(group_id);
CREATE INDEX idx_invites_token ON invites(token);

-- Студенты групп
CREATE INDEX idx_group_students_group ON group_students(group_id);
CREATE INDEX idx_group_students_account ON group_students(account_id);
CREATE INDEX idx_group_students_uid ON group_students(student_uid);

-- Оценки
CREATE INDEX idx_grades_group ON grades(group_id);
CREATE INDEX idx_grades_student ON grades(student_uid);
CREATE INDEX idx_grades_date ON grades(grade_date);
CREATE INDEX idx_grades_discipline ON grades(discipline_ref);

-- Расписание
CREATE INDEX idx_schedules_group ON schedules(group_id);
CREATE INDEX idx_schedules_active ON schedules(is_active);

-- Документы
CREATE INDEX idx_documents_group ON group_documents(group_id);
CREATE INDEX idx_documents_status ON group_documents(status);

-- Аудит логи
CREATE INDEX idx_audit_account ON audit_logs(account_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);