-- ============================================
-- СХЕМА БАЗЫ ДАННЫХ ДЛЯ СИСТЕМЫ АУТЕНТИФИКАЦИИ
-- ============================================

-- 1. АККАУНТЫ (основная таблица пользователей)
CREATE TABLE IF NOT EXISTS accounts (
                                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                                        account_uid TEXT UNIQUE NOT NULL,           -- Публичный UUID
                                        username TEXT UNIQUE NOT NULL,              -- Никнейм (логин)
                                        encrypted_account_key TEXT NOT NULL,        -- Зашифрованный ключ аккаунта
                                        encrypted_validation TEXT NOT NULL,         -- Зашифрованная строка "ACCOUNT_KEY_VALID"
                                        salt TEXT NOT NULL,                         -- Соль для шифрования
                                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                                        last_login DATETIME,
                                        is_active BOOLEAN DEFAULT 1
);

-- Индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_accounts_username ON accounts(username);
CREATE INDEX IF NOT EXISTS idx_accounts_uid ON accounts(account_uid);

-- 2. ПРИВЯЗАННЫЕ OAuth ПРОВАЙДЕРЫ (макс 3 на аккаунт)
CREATE TABLE IF NOT EXISTS account_providers (
                                                 id INTEGER PRIMARY KEY AUTOINCREMENT,
                                                 account_id INTEGER NOT NULL,
                                                 platform_name TEXT NOT NULL CHECK(platform_name IN ('telegram', 'vk', 'google')),
    platform_user_id TEXT NOT NULL,             -- ID пользователя у провайдера
    platform_access_token TEXT,                 -- OAuth токен доступа
    platform_refresh_token TEXT,                -- OAuth refresh токен
    platform_data TEXT,                         -- JSON с данными (имя, аватар, email)
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(account_id, platform_name),          -- Один провайдер один раз на аккаунт
    UNIQUE(platform_name, platform_user_id),    -- Провайдер+юзер уникальны в системе
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    );

-- Индексы для OAuth поиска
CREATE INDEX IF NOT EXISTS idx_providers_platform_user ON account_providers(platform_name, platform_user_id);
CREATE INDEX IF NOT EXISTS idx_providers_account ON account_providers(account_id);

-- 3. СЕССИИ С ИСТОРИЕЙ ВХОДОВ (для уведомлений и безопасности)
CREATE TABLE IF NOT EXISTS sessions (
                                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                                        account_id INTEGER NOT NULL,
                                        token TEXT UNIQUE NOT NULL,                 -- JWT или случайный токен
                                        expires_at DATETIME NOT NULL,               -- Время истечения
                                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                                        last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
                                        user_agent TEXT,                            -- User Agent браузера
                                        ip_address TEXT,                            -- IP адрес
                                        device_info TEXT,                           -- Информация об устройстве
                                        location TEXT,                              -- Геолокация (опционально)
                                        is_active BOOLEAN DEFAULT 1,                -- Активна ли сессия
                                        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    );

-- Индексы для сессий
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_account ON sessions(account_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- 4. ЛОГИ ВХОДОВ (для аудита и уведомлений)
CREATE TABLE IF NOT EXISTS login_logs (
                                          id INTEGER PRIMARY KEY AUTOINCREMENT,
                                          account_id INTEGER NOT NULL,
                                          login_method TEXT NOT NULL CHECK(login_method IN ('password', 'telegram', 'vk', 'google')),
    success BOOLEAN NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    device_info TEXT,
    location TEXT,
    error_message TEXT,                         -- Если не успешно
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    );

-- Индекс для логов
CREATE INDEX IF NOT EXISTS idx_login_logs_account ON login_logs(account_id, created_at DESC);

-- 5. СУЩЕСТВУЮЩИЕ ТАБЛИЦЫ (для интеграции)
-- Эти таблицы уже существуют в вашей системе

-- Группы
CREATE TABLE IF NOT EXISTS groups (
                                      id INTEGER PRIMARY KEY AUTOINCREMENT,
                                      group_uid TEXT UNIQUE NOT NULL,
                                      group_name TEXT NOT NULL,
                                      teacher_id INTEGER NOT NULL,                -- Ссылка на account_id
                                      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                                      FOREIGN KEY (teacher_id) REFERENCES accounts(id) ON DELETE CASCADE
    );

-- Студенты в группах
CREATE TABLE IF NOT EXISTS group_students (
                                              id INTEGER PRIMARY KEY AUTOINCREMENT,
                                              group_id INTEGER NOT NULL,
                                              student_uid TEXT UNIQUE NOT NULL,
                                              student_name TEXT NOT NULL,
                                              encrypted_grade_key TEXT NOT NULL,          -- Зашифрован с помощью account_key учителя
                                              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                                              FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
    );

-- Оценки
CREATE TABLE IF NOT EXISTS grades (
                                      id INTEGER PRIMARY KEY AUTOINCREMENT,
                                      student_id INTEGER NOT NULL,
                                      subject TEXT NOT NULL,
                                      grade INTEGER NOT NULL,
                                      encrypted_data TEXT,                        -- Зашифрованные дополнительные данные
                                      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                                      FOREIGN KEY (student_id) REFERENCES group_students(id) ON DELETE CASCADE
    );

-- 6. ТРИГГЕРЫ ДЛЯ АВТОМАТИЧЕСКИХ ОБНОВЛЕНИЙ

-- Обновление last_activity в сессиях
CREATE TRIGGER IF NOT EXISTS update_session_activity
AFTER UPDATE ON sessions
                            FOR EACH ROW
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