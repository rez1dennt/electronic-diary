"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initDatabase = initDatabase;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path_1 = __importDefault(require("path"));
const dbPath = path_1.default.join(__dirname, '../../school-journal.db');
const db = new better_sqlite3_1.default(dbPath);
db.pragma('foreign_keys = ON');
function initDatabase() {
    console.log('🗄️  Инициализируем базу данных SQLite...');
    // ============================================
    // 1. ОСНОВНЫЕ ТАБЛИЦЫ АУТЕНТИФИКАЦИИ
    // ============================================
    // ###### АККАУНТЫ (ОБНОВЛЕННАЯ СХЕМА) ######
    db.exec(`CREATE TABLE IF NOT EXISTS accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_uid TEXT UNIQUE NOT NULL,
        username TEXT UNIQUE NOT NULL,              -- НИКНЕЙМ вместо email
        encrypted_account_key TEXT NOT NULL,        -- Зашифрованный ключ аккаунта
        encrypted_validation TEXT NOT NULL,         -- Зашифрованная "ACCOUNT_KEY_VALID"
        salt TEXT NOT NULL,                         -- Соль для шифрования
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_login DATETIME,
        is_active BOOLEAN DEFAULT 1
    )`);
    // Настройки аккаунта
    db.exec(`CREATE TABLE IF NOT EXISTS account_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_id INTEGER NOT NULL,
        show_animations BOOLEAN DEFAULT 1,
        theme TEXT DEFAULT 'system',
        notification_new_grade BOOLEAN DEFAULT 1,
        notification_new_login BOOLEAN DEFAULT 1,   -- Уведомления о новых входах
        max_providers INTEGER DEFAULT 3,            -- Макс OAuth провайдеров
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
        UNIQUE(account_id)
    )`);
    // Уведомления аккаунта
    db.exec(`CREATE TABLE IF NOT EXISTS account_notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_id INTEGER NOT NULL,
        type TEXT NOT NULL,                         -- 'new_login', 'grade_update', etc
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        data TEXT,                                  -- JSON с дополнительными данными
        is_read BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    )`);
    // ПРИВЯЗАННЫЕ OAuth ПРОВАЙДЕРЫ (макс 3 на аккаунт)
    db.exec(`CREATE TABLE IF NOT EXISTS account_providers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_id INTEGER NOT NULL,
        platform_name TEXT NOT NULL CHECK(platform_name IN ('telegram', 'vk', 'google')),
        platform_user_id TEXT NOT NULL,
        platform_access_token TEXT,
        platform_refresh_token TEXT,
        platform_data TEXT,                         -- JSON с данными (имя, аватар, email)
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(account_id, platform_name),          -- Один провайдер на аккаунт
        UNIQUE(platform_name, platform_user_id),    -- Провайдер+юзера уникальны
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    )`);
    // СЕССИИ С ИСТОРИЕЙ ВХОДОВ
    db.exec(`CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_id INTEGER NOT NULL,
        token TEXT UNIQUE NOT NULL,                 -- JWT или случайный токен
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
        user_agent TEXT,
        ip_address TEXT,
        device_info TEXT,
        location TEXT,
        is_active BOOLEAN DEFAULT 1,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    )`);
    // ЛОГИ ВХОДОВ (для аудита и уведомлений)
    db.exec(`CREATE TABLE IF NOT EXISTS login_logs (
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
    )`);
    // ============================================
    // 2. СУЩЕСТВУЮЩИЕ ТАБЛИЦЫ (ОСТАВЛЯЕМ КАК ЕСТЬ)
    // ============================================
    // Дисциплины публичные
    db.exec(`CREATE TABLE IF NOT EXISTS disciplines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        code TEXT UNIQUE NOT NULL,
        description TEXT,
        is_public BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    // Расписание
    db.exec(`CREATE TABLE IF NOT EXISTS schedule (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        schedule_uid TEXT UNIQUE NOT NULL,
        platform_name TEXT NOT NULL,
        url TEXT,
        schedule_data TEXT,
        schedule_template_time TEXT
    )`);
    // Колледжи
    db.exec(`CREATE TABLE IF NOT EXISTS college (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        college_name TEXT NOT NULL UNIQUE,
        isActived BOOLEAN DEFAULT 0,
        urlBot TEXT UNIQUE
    )`);
    // Группы (ОБНОВЛЯЕМ: owner_id -> account_id)
    db.exec(`CREATE TABLE IF NOT EXISTS groups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_uid TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL UNIQUE,
        college_id INTEGER,
        encrypted_group_key TEXT NOT NULL,
        schedule_read_token TEXT UNIQUE,
        schedule_write_token TEXT UNIQUE,
        owner_password_hash TEXT NOT NULL,
        owner_account_id INTEGER NOT NULL,          -- Изменено: owner_student_id → owner_account_id
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        is_active BOOLEAN DEFAULT 1,
        FOREIGN KEY (owner_account_id) REFERENCES accounts(id) ON DELETE CASCADE,
        FOREIGN KEY (college_id) REFERENCES college(id)
    )`);
    // Дисциплины групп
    db.exec(`CREATE TABLE IF NOT EXISTS group_disciplines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        code TEXT,
        is_active BOOLEAN DEFAULT 1,
        UNIQUE(group_id, name),
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
    )`);
    // Студенты групп
    db.exec(`CREATE TABLE IF NOT EXISTS group_students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        account_id INTEGER NOT NULL,
        student_uid TEXT NOT NULL UNIQUE,
        encrypted_grade_key TEXT NOT NULL,
        encrypted_schedule_read_key TEXT,
        temp_key TEXT,
        isModerator BOOLEAN DEFAULT 0,
        can_set_grades BOOLEAN DEFAULT 0,
        can_add_remove_students BOOLEAN DEFAULT 0,
        can_add_remove_disciplines BOOLEAN DEFAULT 0,
        can_make_notifications BOOLEAN DEFAULT 0,
        added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        subgroup_id INTEGER,
        UNIQUE(group_id, account_id),
        UNIQUE(group_id, student_uid),
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    )`);
    // Документы
    db.exec(`CREATE TABLE IF NOT EXISTS group_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        start_time DATETIME,
        end_time DATETIME,
        created_by INTEGER NOT NULL,
        approved_by INTEGER,
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES accounts(id),
        FOREIGN KEY (approved_by) REFERENCES accounts(id)
    )`);
    // Подгруппы
    db.exec(`CREATE TABLE IF NOT EXISTS subgroups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        UNIQUE(group_id, name),
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
    )`);
    // Связь группа-аккаунт
    db.exec(`CREATE TABLE IF NOT EXISTS group_links (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_id INTEGER NOT NULL,
        group_id INTEGER NOT NULL,
        UNIQUE(account_id, group_id),
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    )`);
    // Оценки
    db.exec(`CREATE TABLE IF NOT EXISTS grades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        student_uid TEXT NOT NULL,
        encrypted_value TEXT NOT NULL,
        scale_type TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_by TEXT NOT NULL,
        discipline_ref TEXT NOT NULL,
        grade_type TEXT DEFAULT 'regular',
        grade_date DATE NOT NULL,
        encrypted_comment TEXT,
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
        FOREIGN KEY (group_id, student_uid)
            REFERENCES group_students(group_id, student_uid) ON DELETE CASCADE,
        FOREIGN KEY (group_id, created_by)
            REFERENCES group_students(group_id, student_uid)
    )`);
    // ============================================
    // 3. ИНДЕКСЫ ДЛЯ ОПТИМИЗАЦИИ
    // ============================================
    // Индексы для аутентификации
    db.exec('CREATE INDEX IF NOT EXISTS idx_accounts_username ON accounts(username)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_accounts_uid ON accounts(account_uid)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_accounts_active ON accounts(is_active)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_providers_platform_user ON account_providers(platform_name, platform_user_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_providers_account ON account_providers(account_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_sessions_account ON sessions(account_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_sessions_active ON sessions(is_active)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_login_logs_account ON login_logs(account_id, created_at DESC)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_login_logs_method ON login_logs(login_method)');
    // Индексы для групп (обновлённые)
    db.exec('CREATE INDEX IF NOT EXISTS idx_groups_uid ON groups(group_uid)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_groups_owner ON groups(owner_account_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_groups_active ON groups(is_active)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_group_students_group ON group_students(group_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_group_students_account ON group_students(account_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_group_students_uid ON group_students(student_uid)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_group_students_group_uid ON group_students(group_id, student_uid)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_group_students_moderator ON group_students(isModerator)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_grades_group ON grades(group_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_grades_student ON grades(student_uid)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_grades_group_student ON grades(group_id, student_uid)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_grades_date ON grades(grade_date)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_grades_created_by ON grades(created_by)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_grades_discipline ON grades(discipline_ref)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_grades_type ON grades(grade_type)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_group_disciplines_group ON group_disciplines(group_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_group_disciplines_active ON group_disciplines(is_active)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_subgroups_group ON subgroups(group_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_documents_group ON group_documents(group_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_documents_type ON group_documents(type)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_documents_created ON group_documents(created_by)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_schedule_uid ON schedule(schedule_uid)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_group_links_account ON group_links(account_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_group_links_group ON group_links(group_id)');
    // ============================================
    // 4. ТРИГГЕРЫ ДЛЯ АВТОМАТИЧЕСКИХ ОБНОВЛЕНИЙ
    // ============================================
    // Обновление last_activity в сессиях
    db.exec(`
        CREATE TRIGGER IF NOT EXISTS update_session_activity
        AFTER UPDATE ON sessions
        FOR EACH ROW
        BEGIN
            UPDATE sessions SET last_activity = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END;
    `);
    // Обновление updated_at в провайдерах
    db.exec(`
        CREATE TRIGGER IF NOT EXISTS update_provider_timestamp
        AFTER UPDATE ON account_providers
        FOR EACH ROW
        BEGIN
            UPDATE account_providers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END;
    `);
    // Автоматическое создание настроек при создании аккаунта
    db.exec(`
        CREATE TRIGGER IF NOT EXISTS create_account_settings
        AFTER INSERT ON accounts
        FOR EACH ROW
        BEGIN
            INSERT INTO account_settings (account_id) VALUES (NEW.id);
        END;
    `);
    // Обновление last_login в аккаунте при успешном входе
    db.exec(`
        CREATE TRIGGER IF NOT EXISTS update_last_login
        AFTER INSERT ON sessions
        FOR EACH ROW
        BEGIN
            UPDATE accounts SET last_login = CURRENT_TIMESTAMP WHERE id = NEW.account_id;
        END;
    `);
    // Уведомление о новом входе
    db.exec(`
        CREATE TRIGGER IF NOT EXISTS notify_new_login
        AFTER INSERT ON login_logs
        FOR EACH ROW
        WHEN NEW.success = 1
        BEGIN
            INSERT INTO account_notifications (account_id, type, title, message, data)
            SELECT
                NEW.account_id,
                'new_login',
                'Новый вход в аккаунт',
                'В ваш аккаунт выполнен вход с нового устройства',
                json_object(
                    'ip_address', NEW.ip_address,
                    'device_info', NEW.device_info,
                    'location', NEW.location,
                    'login_method', NEW.login_method,
                    'timestamp', NEW.created_at
                )
            FROM account_settings
            WHERE account_id = NEW.account_id
                AND notification_new_login = 1;
        END;
    `);
    console.log('✅ База данных инициализирована!');
    console.log('📊 Таблицы: accounts, account_providers, sessions, login_logs');
    console.log('📊 Группы: groups, group_students, grades');
    console.log('🔔 Триггеры: уведомления, обновления времени');
}
exports.default = db;
