import * as crypto from "./cryptoService";
import { Database } from 'better-sqlite3';
import { Group, GroupStudent } from '../types';

export class GroupService {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    public createGroup(params: {
        id: number,
        owner_student_uid: string;
        max_students: number;
        group_name?: string;
        group_type?: string;
        college_id?: number | null;
        students: string[];
    }): Group | null {
        const {
            id,
            owner_student_uid,
            max_students,
            group_name = '',
            group_type = 'study',
            college_id = null,
            students
        } = params;

        const public_key = this.getAccountPublicKey(id);
        if (!public_key) {
            console.error('Public key not found');
            return null;
        }

        if (!Array.isArray(students) || students.length === 0) {
            console.error('Students array is required');
            return null;
        }

        // Проверяем, что староста есть в списке студентов
        const ownerInList = students.some(s => s === owner_student_uid);
        if (!ownerInList) {
            console.error('Owner student must be in students list');
            return null;
        }

        try {
            const tx = this.db.transaction(() => {
                // 1. Генерируем уникальный идентификатор группы
                const group_uid = crypto.generateUUID();

                // 2. Генерируем групповой ключ
                const groupKey = crypto.generateGroupKey();
                console.log("GROUP_KEY: ", groupKey);

                // 3. Шифруем групповой ключ серверным ключом
                const serverEncrypted = crypto.encryptWithServerKey(groupKey);
                const group_key_server = serverEncrypted.encrypted.toString('base64');
                const group_key_iv = serverEncrypted.iv.toString('base64');

                // 4. Шифруем групповой ключ публичным ключом старосты
                const encryptedGroupKeyForOwner = crypto.encryptWithPublicKey(groupKey, public_key);
                const moderator_group_key = encryptedGroupKeyForOwner.toString('base64');

                // 5. Создаем группу
                const insertGroup = this.db.prepare(`
                    INSERT INTO groups (
                        group_uid,
                        group_name,
                        group_type,
                        college_id,
                        group_key_server,
                        group_key_iv,
                        max_students,
                        created_at,
                        updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                `);

                const groupResult = insertGroup.run(
                    group_uid,
                    group_name,
                    group_type,
                    college_id,
                    group_key_server,
                    group_key_iv,
                    max_students
                );

                const group_id = groupResult.lastInsertRowid as number;

                // 6. Добавляем запись связывания аккаунта с группой
                const insertGroupAccount = this.db.prepare(`
                    INSERT INTO group_accounts (account_id, group_id, joined_at)
                    VALUES (?, ?, CURRENT_TIMESTAMP)
                `);
                insertGroupAccount.run(id, group_id);

                // 7. Добавляем студентов
                const insertStudent = this.db.prepare(`
                    INSERT INTO group_students (
                        group_id,
                        account_id,
                        student_uid,
                        moderator_group_key,
                        grade_key,
                        moderator_grade_key,
                        moderator_grade_iv,
                        is_moderator,
                        status,
                        added_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                `);

                for (const student of students) {
                    const isOwner = student === owner_student_uid;

                    // Для каждого студента генерируем уникальный ключ для оценок
                    const gradeKey = crypto.generateGroupKey();
                    console.log(student, gradeKey);

                    // Шифруем grade_key групповым ключом для старосты
                    const encryptedGradeKey = crypto.encryptWithGroupKey(gradeKey, groupKey);

                    // Вставляем студента
                    insertStudent.run(
                        group_id,
                        isOwner ? id : null, // account_id только для старосты
                        student,
                        isOwner ? moderator_group_key : '', // moderator_group_key только для старосты
                        '', // grade_key оставляем пустым для студентов
                        encryptedGradeKey.encrypted.toString('base64'), // moderator_grade_key
                        encryptedGradeKey.iv.toString('base64'), // moderator_grade_iv
                        isOwner ? 1 : 0, // is_moderator
                        isOwner ? 'active' : 'EMPTY' // статус
                    );
                }

                // 8. Получаем созданную группу
                const group = this.getGroupDataByID(group_id);
                if (!group) {
                    throw new Error('Failed to retrieve created group');
                }

                return group;
            });

            return tx();
        } catch (error) {
            console.error('Error creating group:', error);
            return null;
        }
    }

    // Вспомогательный метод для получения публичного ключа аккаунта
    public getAccountPublicKey(account_id: number): string | null {
        try {
            const row = this.db.prepare(`
                SELECT public_key 
                FROM accounts 
                WHERE id = ?
            `).get(account_id) as { public_key: string } | undefined;

            return row?.public_key || null;
        } catch (error) {
            console.error('Error getting account public key:', error);
            return null;
        }
    }

    // Вспомогательный метод для проверки существования аккаунта
    public verifyAccountOwnsStudent(account_id: number, student_uid: string): boolean {
        try {
            const row = this.db.prepare(`
                SELECT 1 
                FROM group_students 
                WHERE account_id = ? AND student_uid = ?
            `).get(account_id, student_uid);

            return !!row;
        } catch (error) {
            console.error('Error verifying account-student ownership:', error);
            return false;
        }
    }

    // Метод для обновления ключа студента при присоединении
    public updateStudentEncryption(
        group_id: number,
        student_uid: string,
        account_id: number
    ): boolean {
        try {
            // Получаем зашифрованный групповой ключ с сервера
            const groupRow = this.db.prepare(`
                SELECT group_key_server, group_key_iv 
                FROM groups 
                WHERE id = ?
            `).get(group_id) as { group_key_server: string; group_key_iv: string } | undefined;

            if (!groupRow) {
                console.error('Group not found');
                return false;
            }

            const public_key = this.getAccountPublicKey(account_id);
            if (!public_key) {
                console.error('Group not found');
                return false;
            }

            // Декрипт группового ключа серверным ключом (в реальности на сервере)
            const encryptedGroupKey = Buffer.from(groupRow.group_key_server, 'base64');
            const iv = Buffer.from(groupRow.group_key_iv, 'base64');

            // Здесь должна быть логика дешифрования серверным ключом
            const groupKey = crypto.decryptWithServerKey(encryptedGroupKey, iv);

            // Шифруем групповой ключ публичным ключом нового пользователя
            const encryptedGroupKeyForUser = crypto.encryptWithPublicKey(groupKey, public_key);

            // Обновляем запись студента
            const updateStmt = this.db.prepare(`
                UPDATE group_students 
                SET account_id = ?, 
                    moderator_group_key = ?,
                    status = 'active',
                    updated_at = CURRENT_TIMESTAMP
                WHERE group_id = ? AND student_uid = ?
            `);

            updateStmt.run(account_id, encryptedGroupKeyForUser.toString('base64'), group_id, student_uid); // Заглушка

            return true;
        } catch (error) {
            console.error('Error updating student encryption:', error);
            return false;
        }
    }

    // Остальные методы остаются без изменений
    public setStatus(group_id: number, student_uid: string, status: string): boolean {
        try {
            const stmt = this.db.prepare(`
                UPDATE group_students
                SET status = ?
                WHERE group_id = ? AND student_uid = ?
            `);
            stmt.run(status, group_id, student_uid);
            return true;
        } catch (error) {
            console.error('Error setting status:', error);
            return false;
        }
    }

    public isAccountInGroup(group_id: number, account_id: number): boolean {
        try {
            const row = this.db.prepare(`
                SELECT id 
                FROM group_accounts 
                WHERE account_id = ? AND group_id = ?
            `).get(account_id, group_id) as { id: number } | undefined;
            return row !== undefined;
        } catch (error) {
            console.error('Error checking if account is in group:', error);
            return false;
        }
    }


    public addStudentAccount(
        group_id: number,
        student_uid: string,
        account_id: number
    ): boolean {
        try {
            // 1. Проверяем студента
            const studentRow = this.db.prepare(`
            SELECT id, status, account_id
            FROM group_students
            WHERE group_id = ? AND student_uid = ?
        `).get(group_id, student_uid) as {
                id: number;
                status: string;
                account_id: number | null;
            } | undefined;

            if (!studentRow) {
                console.warn('Student not found');
                return false;
            }

            if (studentRow.account_id !== null) {
                console.warn('Student already linked to account');
                return false;
            }

            if (
                studentRow.status !== 'EMPTY' &&
                studentRow.status !== 'invite' &&
                studentRow.status !== 'INVITE'
            ) {
                console.warn('Invalid student status');
                return false;
            }

            // 2. Проверяем, что аккаунт ещё не в группе
            const exists = this.db.prepare(`
            SELECT 1 FROM group_students
            WHERE group_id = ? AND account_id = ?
        `).get(group_id, account_id);

            if (exists) {
                console.warn('Account already in group');
                return false;
            }

            // 3. Получаем public_key пользователя
            const publicKey = this.getAccountPublicKey(account_id);
            if (!publicKey) {
                console.error('Public key not found');
                return false;
            }

            // 4. Транзакция
            const tx = this.db.transaction(() => {
                // 4.1 Получаем всё для дешифровки
                const row = this.db.prepare(`
                SELECT
                    gs.id,
                    gs.moderator_grade_key,
                    gs.moderator_grade_iv,
                    g.group_key_server,
                    g.group_key_iv
                FROM group_students gs
                JOIN groups g ON g.id = gs.group_id
                WHERE gs.group_id = ? AND gs.student_uid = ?
            `).get(group_id, student_uid) as {
                    id: number;
                    moderator_grade_key: string;
                    moderator_grade_iv: string;
                    group_key_server: string;
                    group_key_iv: string;
                };

                if (!row) {
                    throw new Error('Encryption data not found');
                }

                // 4.2 Расшифровываем groupKey серверным ключом
                const groupKey = crypto.decryptWithServerKeyBase64(
                    row.group_key_server,
                    row.group_key_iv
                );

                // 4.3 Расшифровываем gradeKey групповым ключом
                const gradeKey = crypto.decryptWithGroupKeyBase64(
                    row.moderator_grade_key,
                    row.moderator_grade_iv,
                    groupKey
                );

                // 4.4 Шифруем gradeKey публичным ключом пользователя
                const encryptedGradeKeyForUser =
                    crypto.encryptWithPublicKey(gradeKey, publicKey)
                        .toString('base64');

                // 4.5 Обновляем студента
                this.db.prepare(`
                UPDATE group_students
                SET
                    account_id = ?,
                    grade_key = ?,
                    status = 'active',
                    joinHash = NULL,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            `).run(
                    account_id,
                    encryptedGradeKeyForUser,
                    row.id
                );

                // 4.6 Добавляем связь аккаунта с группой
                this.db.prepare(`
                INSERT OR IGNORE INTO group_accounts
                (account_id, group_id, joined_at)
                VALUES (?, ?, CURRENT_TIMESTAMP)
            `).run(account_id, group_id);

                return true;
            });

            return tx();

        } catch (error) {
            console.error('Error assigning account to student:', error);
            return false;
        }
    }



    public isOwner(group_id: number, student_uid: string): boolean | undefined {
        try {
            const row = this.db.prepare(`
                SELECT is_moderator
                FROM group_students
                WHERE student_uid = ? AND group_id = ?
            `).get(student_uid, group_id) as GroupStudent;

            return row ? Boolean(row.is_moderator) : false;

        } catch (error) {
            console.log(error)
            return false;
        }
    }

    public getAllStudentRecordsUIDs(group_id: number): string[] {

        try {
            const rows = this.db.prepare(`
                SELECT student_uid
                FROM group_students
                WHERE group_id = ?
            `).all(group_id) as { student_uid: string }[];

            if (rows) {
                return rows.map(row => row.student_uid);
            } else {
                return [];
            }
        } catch (error) {
            console.log(error)
            return [];
        }
    }

    // Отдельный метод для проверки возможности добавления студента
    public canAddStudentToGroup(group_id: number): {
        canAdd: boolean;
        error?: string;
        maxStudents?: number;
        currentActive?: number;
        availableSlots?: number;
    } {
        try {
            // Получаем информацию о группе с подсчетом только активных студентов
            const groupInfo = this.db.prepare(`
                SELECT 
                    g.max_students, 
                    COUNT(CASE WHEN gs.account_id IS NOT NULL AND gs.is_active = 1 THEN 1 END) as current_active_students,
                    COUNT(CASE WHEN gs.account_id IS NULL AND gs.is_active = 1 THEN 1 END) as pending_invites
                FROM groups g
                LEFT JOIN group_students gs ON g.id = gs.group_id
                WHERE g.id = ?
                GROUP BY g.id
            `).get(group_id) as {
                max_students: number;
                current_active_students: number;
                pending_invites: number;
            } | undefined;

            if (!groupInfo) {
                return {
                    canAdd: false,
                    error: 'Group not found',
                    maxStudents: 0,
                    currentActive: 0,
                    availableSlots: 0
                };
            }

            const { max_students, current_active_students, pending_invites } = groupInfo;
            const availableSlots = max_students - current_active_students;

            // Проверяем, есть ли свободные места для активных студентов
            if (current_active_students >= max_students) {
                return {
                    canAdd: false,
                    error: `Group is full. Current active students: ${current_active_students}, Max: ${max_students}`,
                    maxStudents: max_students,
                    currentActive: current_active_students,
                    availableSlots: 0
                };
            }

            return {
                canAdd: true,
                maxStudents: max_students,
                currentActive: current_active_students,
                availableSlots: availableSlots
            };

        } catch (error) {
            console.error('Error checking group capacity:', error);
            return {
                canAdd: false,
                error: 'Error checking group capacity',
                maxStudents: 0,
                currentActive: 0,
                availableSlots: 0
            };
        }
    }


    public getGroupDataByUID(group_uid: string): Group | null {
        const row = this.db.prepare(`SELECT * FROM groups WHERE group_uid = ?`).get(group_uid);
        return (row as Group) || null;
    }

    public getGroupDataByID(group_id: number): Group | null {
        const row = this.db.prepare(`SELECT * FROM groups WHERE id = ?`).get(group_id);
        return (row as Group) || null;
    }

    public getStudentData(group_id: number, account_id: number): GroupStudent | null {
        const row = this.db.prepare(`
            SELECT * 
            FROM group_students 
            WHERE group_id = ? AND account_id = ?
        `).get(group_id, account_id);
        return (row as GroupStudent) || null;
    }

    public getStudentDataByJoinHash(group_id: number, join_hash: string): GroupStudent | null {
        try {
            const row = this.db.prepare(`
            SELECT * 
            FROM group_students 
            WHERE group_id = ? AND joinHash = ?
        `).get(group_id, join_hash);

            return (row as GroupStudent) || null;
        } catch (error) {
            console.error('Error getting student data by join hash:', error);
            return null;
        }
    }

    public getAllStudents(): GroupStudent[] {
        const rows = this.db.prepare(`SELECT * FROM group_students`).all() as GroupStudent[];
        return rows;
    }

    public setJoinHash(student_uid: string, joinHash: string): boolean {
        try {
            if (!joinHash) {
                return false;
            }

            const stmt = this.db.prepare(`
            UPDATE group_students
            SET joinHash = ?
            WHERE student_uid = ?
        `);

            const result = stmt.run(joinHash, student_uid);

            // Проверяем, была ли обновлена хотя бы одна строка
            return result.changes > 0;

        } catch (error) {
            console.error('Error setting join hash:', error);
            return false;
        }
    }

    getAll(): Group[] {
        const rows = this.db.prepare(`SELECT * FROM groups`).all() as Group[];
        return rows;
    }
}