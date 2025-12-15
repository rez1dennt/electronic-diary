import { Request, Response } from "express";
import db from "../db/sqlite";
import { v4 as uuidv4 } from "uuid";
import { Account, DatabaseGroup, DatabaseGroupStudent, CountResult } from "../types/db";

export class AuthController {
    // 1. Проверка email перед регистрацией
    async checkEmail(req: Request, res: Response) {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: "Email обязателен" });
        }

        // Простая валидация email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: "Неверный формат email" });
        }

        // Проверяем, существует ли email
        const existing = db
            .prepare("SELECT id FROM accounts WHERE email = ?")
            .get(email);

        // ✅ Правильные сообщения в зависимости от результата
        if (existing) {
            return res.json({
                available: false,
                message: "Email уже используется",
            });
        } else {
            return res.json({
                available: true,
                message: "Email доступен",
            });
        }
        
    } catch (error: any) {
        console.error("Ошибка проверки email:", error);
        res.status(500).json({ error: "Внутренняя ошибка сервера" });
    }
}

    async all(req: Request, res: Response) {
        try {
            const accounts = db
                .prepare("SELECT * FROM accounts")
                .all() as any[];

            res.json({ accounts });
        } catch (error: any) {}
    }

    // Функция для получения соли по email
    async getSalt(req: Request, res: Response) {
        try {
            const { email } = req.body;

            if (!email) {
                return res.status(400).json({ 
                    error: "Email обязателен" 
                });
            }

            // Простая валидация email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return res.status(400).json({ 
                    error: "Неверный формат email" 
                });
            }

            // Ищем аккаунт и получаем соль
            const account = db
                .prepare(`
                    SELECT salt FROM accounts 
                    WHERE email = ? AND is_active = 1
                `)
                .get(email) as Account || undefined;

            if (!account) {
                return res.status(404).json({ 
                    error: "Аккаунт не найден" 
                });
            }

            // Возвращаем соль
            return res.json({
                success: true,
                salt: account.salt,
                message: "Соль получена"
            });

        } catch (error: any) {
            console.error("Ошибка получения соли:", error);
            return res.status(500).json({ 
                error: "Внутренняя ошибка сервера" 
            });
        }
    }

    // 2. Регистрация с уже зашифрованными данными от клиента
    async register(req: Request, res: Response) {
        try {
            const {
                email,
                encryptedAccountKey, // Ключ аккаунта, зашифрованный паролем на клиенте
                passwordHash, // Хеш пароля (bcrypt)
                salt, // Соль для пароля
            } = req.body;

            // Валидация обязательных полей
            if (!email || !encryptedAccountKey || !passwordHash || !salt) {
                return res.status(400).json({
                    error: "Все поля обязательны для регистрации",
                });
            }

            // Двойная проверка email (на случай race condition)
            const existing = db
                .prepare("SELECT id FROM accounts WHERE email = ?")
                .get(email);
            if (existing) {
                return res.status(400).json({
                    error: "Пользователь с таким email уже существует",
                });
            }

            // Генерируем уникальный UID для аккаунта
            const accountUid = uuidv4();
            const now = new Date().toISOString();

            // Вставляем данные в базу
            // Важно: сервер НЕ знает пароль и не может расшифровать accountKey
            const stmt = db.prepare(`
                INSERT INTO accounts 
                (account_uid, email, password_hash, encrypted_account_key, salt, created_at, last_login, is_active)
                VALUES (?, ?, ?, ?, ?, ?, ?, 1)
            `);

            const result = stmt.run(
                accountUid,
                email,
                passwordHash,
                encryptedAccountKey,
                salt,
                now,
                now
            );

            // Создаем настройки по умолчанию
            const settingsStmt = db.prepare(`
                INSERT INTO account_settings (account_id, show_animations, theme, notification_new_grade)
                VALUES (?, 1, 'system', 1)
            `);
            settingsStmt.run(result.lastInsertRowid);

            res.status(201).json({
                success: true,
                account: {
                    uid: accountUid,
                    email: email,
                    created_at: now,
                },
                message: "Аккаунт успешно создан",
            });
        } catch (error: any) {
            console.error("Ошибка регистрации:", error);

            // Проверяем на уникальность constraint
            if (error.message && error.message.includes("UNIQUE constraint failed")) {
                return res.status(400).json({
                    error: "Пользователь с таким email уже существует",
                });
            }

            res.status(500).json({
                error: "Ошибка при создании аккаунта",
            });
        }
    }


    // 3. Логин - клиент присылает хеш пароля для проверки
    async login(req: Request, res: Response) {
        try {
            const { email, passwordHash } = req.body;

            if (!email || !passwordHash) {
                return res.status(400).json({
                    error: "Email и passwordHash обязательны",
                });
            }

            // Ищем аккаунт
            const account = db
                .prepare(`
                    SELECT * FROM accounts 
                    WHERE email = ? AND is_active = 1
                `)
                .get(email) as Account || undefined;

            if (!account) {
                return res.status(401).json({
                    error: "Неверный email или пароль",
                });
            }

            // Сравниваем хеши паролей
            if (account.password_hash !== passwordHash) {
                return res.status(401).json({
                    error: "Неверный email или пароль",
                });
            }

            // Обновляем время последнего входа
            db.prepare("UPDATE accounts SET last_login = ? WHERE id = ?").run(
                new Date().toISOString(),
                account.id
            );

            // Получаем группы пользователя
            const groups = await this.getUserGroups(account.id);

            // Получаем настройки пользователя
            const settings = db
                .prepare(`
                    SELECT * FROM account_settings 
                    WHERE account_id = ?
                `)
                .get(account.id) || {
                    show_animations: true,
                    theme: 'system',
                    notification_new_grade: true
                };

            // Возвращаем данные аккаунта + группы + настройки
            res.json({
                success: true,
                account: {
                    id: account.id,
                    uid: account.account_uid,
                    email: account.email,
                    last_login: account.last_login,
                    encrypted_account_key: account.encrypted_account_key,
                    created_at: account.created_at
                },
                groups: groups,
                settings: settings,
                isLoggedIn: true
            });
        } catch (error: any) {
            console.error("Ошибка авторизации:", error);
            res.status(500).json({
                error: "Ошибка авторизации",
            });
        }
    }

    /**
     * Вспомогательная функция для получения групп пользователя
     */
    private async getUserGroups(accountId: number): Promise<any[]> {
        const userGroups: any[] = [];

        // 1. Получаем группы, где пользователь является владельцем
        const ownedGroupsQuery = db.prepare(`
            SELECT g.*, 'owner' as role 
            FROM groups g 
            WHERE g.owner_id = ? AND g.is_active = 1
        `);
        const ownedGroups = ownedGroupsQuery.all(accountId);

        // 2. Получаем группы, где пользователь подключен как студент
        const studentGroupsQuery = db.prepare(`
            SELECT g.*, gs.*, 'student' as role
            FROM groups g
            INNER JOIN group_students gs ON g.id = gs.group_id
            WHERE gs.account_id = ? AND g.is_active = 1
        `);
        const studentGroups = studentGroupsQuery.all(accountId) as DatabaseGroupStudent[];

        // 4. Обработка групп-студента
        for (const record of studentGroups) {
            // Получаем количество студентов в группе
            const studentCountQuery = db.prepare(`
                SELECT COUNT(*) as count 
                FROM group_students 
                WHERE group_id = ?
            `);
            const studentCount = studentCountQuery.get(record.id) as CountResult;

            userGroups.push({
                group: {
                    id: record.id,
                    group_uid: record.group_uid,
                    encrypted_group_key: record.encrypted_group_key,
                    schedule_read_token: record.schedule_read_token,
                    schedule_write_token: record.schedule_write_token,
                    owner_id: record.owner_id,
                    created_at: record.created_at,
                    is_active: record.is_active === 1,
                    student_count: studentCount?.count || 0,
                },
                studentRecord: {
                    id: record.id,
                    group_id: record.group_id,
                    account_id: record.account_id,
                    student_uid: record.student_uid,
                    encrypted_grade_key: record.encrypted_grade_key,
                    encrypted_schedule_read_key: record.encrypted_schedule_read_key,
                    temp_key: record.temp_key,
                    isModerator: record.isModerator === 1,
                    can_set_grades: record.can_set_grades === 1,
                    can_add_remove_students: record.can_add_remove_students === 1,
                    can_add_remove_disciplines: record.can_add_remove_disciplines === 1,
                    can_make_notifications: record.can_make_notifications === 1,
                    added_at: record.added_at,
                    subgroup_id: record.subgroup_id
                },
                isOwner: false,
                role: 'student',
                permissions: {
                    canSetGrades: record.can_set_grades === 1,
                    canAddRemoveStudents: record.can_add_remove_students === 1,
                    canAddRemoveDisciplines: record.can_add_remove_disciplines === 1,
                    canMakeNotifications: record.can_make_notifications === 1
                }
            });
        }

        return userGroups;
    }
}