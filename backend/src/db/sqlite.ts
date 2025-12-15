// backend/src/db/sqlite.ts
import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(__dirname, '../../school-journal.db');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

export function initDatabase() {
    console.log('🗄️  Инициализируем базу данных SQLite...');

    // ###### ДИСЦИПЛИНЫ ПУБЛИЧНЫЕ ######
    db.exec(`CREATE TABLE IF NOT EXISTS disciplines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        code TEXT UNIQUE NOT NULL,
        description TEXT,
        is_public BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );`);

    // ###### АККАУНТЫ ######
    db.exec(`CREATE TABLE IF NOT EXISTS accounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            account_uid TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            encrypted_account_key TEXT NOT NULL,
            salt TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            last_login DATETIME,
            is_active BOOLEAN DEFAULT 1
        )
    `);

    db.exec(`CREATE TABLE IF NOT EXISTS account_notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            account_id INTEGER UNIQUE NOT NULL,
            data TEXT NOT NULL,
            FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
        )`);

    db.exec(`CREATE TABLE IF NOT EXISTS account_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_id INTEGER NOT NULL,
        show_animations BOOLEAN DEFAULT 1,
        theme TEXT DEFAULT 'system',
        notification_new_grade BOOLEAN DEFAULT 1,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    )
    `);

    // Привязанные входы
    db.exec(`CREATE TABLE IF NOT EXISTS account_platforms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_id INTEGER NOT NULL,
        platform_name TEXT NOT NULL,
        platform_user_id TEXT NOT NULL,
        platform_access_token TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(account_id, platform_name),
        UNIQUE(platform_name, platform_user_id),
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
        )
`);

    // ###### РАСПИСАНИЕ ######
    db.exec(`CREATE TABLE IF NOT EXISTS schedule (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        schedule_uid TEXT UNIQUE NOT NULL,
        platfrom_name TEXT NOT NULL,
        url TEXT,
        schedule_data TEXT,
        schedule_template_time TEXT
    );`);

    // ###### КОЛЛЕДЖИ ######
    db.exec(`CREATE TABLE IF NOT EXISTS college (
        id INTEGER PRIMARY KEY AUTOINCREMENT,               -- ID колледжа
        college_name TEXT NOT NULL UNIQUE,                  -- Название колледжа
        isActived BOOLEAN DEFAULT 0,                        -- Активен ли колледж
        urlBot TEXT UNIQUE                                  -- URL бота (если колледж активен)
    );`);

    // ###### ГРУППЫ ######
    db.exec(`CREATE TABLE IF NOT EXISTS groups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_uid TEXT NOT NULL UNIQUE,                 -- Уникальный идентификатор группы (публичный)
        type TEXT NOT NULL UNIQUE,                      -- Тип группы (по умолчанию: учебная)
        college_id INTEGER,                             -- Колледж 
        encrypted_group_key TEXT NOT NULL,              -- Зашифрованный ключ группы
        schedule_read_token TEXT UNIQUE,                -- Токен для чтения расписания
        schedule_write_token TEXT UNIQUE,               -- Токен для записи расписания
        owner_password_hash TEXT NOT NULL,              -- Хэш пароля владельца группы
        owner_student_id INTEGER NOT NULL,              -- ID студента-владельца группы
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,  -- Дата создания группы
        is_active BOOLEAN DEFAULT 1,                    -- Активна ли группа (по умолчанию: да)
        FOREIGN KEY (owner_student_id) REFERENCES  group_students(id)
    );`);

    // Дисциплины групп
    db.exec(`CREATE TABLE IF NOT EXISTS group_disciplines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        code TEXT,
        is_active BOOLEAN DEFAULT 1,
        UNIQUE(group_id, name),
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
    );`);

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
    );`);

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
        );`);

    // Подгруппы
    db.exec(`CREATE TABLE IF NOT EXISTS subgroups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        UNIQUE(group_id, name),
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
    );`);

    // Связь группа-аккаунт
    db.exec(`CREATE TABLE IF NOT EXISTS group_links (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account_id INTEGER NOT NULL,
        group_id TEXT NOT NULL,
        UNIQUE(account_id, group_id),
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    );`);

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
);`);

    // ИНДЕКСЫ
    db.exec('CREATE INDEX IF NOT EXISTS idx_accounts_email ON accounts(email)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_accounts_uid ON accounts(account_uid)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_accounts_active ON accounts(is_active)');
    
    db.exec('CREATE INDEX IF NOT EXISTS idx_groups_uid ON groups(group_uid)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_groups_owner ON groups(owner_id)');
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
    
    db.exec('CREATE INDEX IF NOT EXISTS idx_platform_links_account ON platform_links(account_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_platform_links_platform ON platform_links(platform_name)');

    console.log('✅ База данных готова!');
}

export default db;