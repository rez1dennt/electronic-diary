import crypto from 'crypto';
import { Database } from 'better-sqlite3';
import { Group, GroupStudent } from '../types';

export class GroupService {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    public createGroup(params: {
        owner_account_id: number;
        owner_student_uid: string;
        encrypted_group_key: string;
        encrypted_group_iv: string;
        group_data_iv: string;
        max_students: number;
        group_name?: string;
        group_type?: string;
        college_id?: number | null;
        students: {
            student_uid: string;
            index: number;
            encrypted_grade_key: { key: string; iv: string };
        }[];
    }): Group | null {
        const {
            owner_account_id,
            owner_student_uid,
            encrypted_group_key,
            encrypted_group_iv,
            group_data_iv,
            max_students,
            group_name = '',
            group_type = 'study',
            college_id = null,
            students
        } = params;

        try {
            const tx = this.db.transaction(() => {
                const group_uid = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;

                // 1️⃣ Вставляем группу с временным owner_student_uid (null)
                const insertGroup = this.db.prepare(`
                INSERT INTO groups (
                    group_uid,
                    group_name,
                    group_type,
                    college_id,
                    encrypted_group_key,
                    encrypted_group_iv,
                    group_data_iv,
                    owner_student_uid,
                    max_students
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);

                const groupResult = insertGroup.run(
                    group_uid,
                    group_name,
                    group_type,
                    college_id,
                    encrypted_group_key,
                    encrypted_group_iv,
                    group_data_iv,
                    null, // пока null, чтобы FK не ломался
                    max_students
                );

                const group_id = groupResult.lastInsertRowid as number;

                // 2️⃣ Вставляем студентов
                const insertStudent = this.db.prepare(`
                INSERT INTO group_students (
                    group_id,
                    student_uid,
                    encrypted_group_key,
                    encrypted_group_iv,
                    encrypted_grade_key,
                    encrypted_grade_iv,
                    status,
                    is_moderator
                ) VALUES (?, ?, '', '', ?, ?, 'EMPTY', ?)
            `);

                for (const s of students) {
                    const isOwner = s.student_uid === owner_student_uid;
                    insertStudent.run(
                        group_id,
                        s.student_uid,
                        s.encrypted_grade_key.key,
                        s.encrypted_grade_key.iv,
                        isOwner ? 1 : 0
                    );
                }

                // 3️⃣ Обновляем owner_student_uid в группе (теперь FK валиден)
                const updateOwner = this.db.prepare(`
                UPDATE groups
                SET owner_student_uid = ?
                WHERE id = ?
            `);
                updateOwner.run(owner_student_uid, group_id);

                // 4️⃣ Привязываем аккаунт старосты к группе
                const insertGroupAccount = this.db.prepare(`
                INSERT INTO group_accounts (account_id, group_id)
                VALUES (?, ?)
            `);
                insertGroupAccount.run(owner_account_id, group_id);

                // 5️⃣ Связываем account_id с student_uid старосты
                const bindOwnerStudent = this.db.prepare(`
                UPDATE group_students
                SET account_id = ?
                WHERE group_id = ? AND student_uid = ?
            `);
                bindOwnerStudent.run(owner_account_id, group_id, owner_student_uid);

                return this.getGroupDataByID(group_id);
            });

            return tx();
        } catch (error) {
            console.error('Error creating group:', error);
            return null;
        }
    }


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

    /**
 * Метод для привязки account_id к существующему student_uid в группе
 * Добавляет только если status = 'empty' || 'invite'
 */
    public addStudentAccount(group_id: number, student_uid: string, account_id: number): boolean {
        try {
            const row = this.db.prepare(`
            SELECT id, status
            FROM group_students
            WHERE group_id = ? AND student_uid = ?
        `).get(group_id, student_uid) as { id: number, status: string };

            if (!row) {
                console.warn(`Student UID ${student_uid} not found in group ${group_id}`);
                return false;
            }

            // Исправленная проверка статуса
            if (row.status !== 'empty' && row.status !== 'invite') {
                console.warn(`Student UID ${student_uid} in group ${group_id} already has account assigned or wrong status: ${row.status}`);
                return false;
            }

            this.db.prepare(`
            UPDATE group_students
            SET account_id = ?, status = 'active'
            WHERE id = ?
        `).run(account_id, row.id);

            return true;
        } catch (error) {
            console.error('Error assigning account to student:', error);
            return false;
        }
    }


    public isOwner(group_id: number, student_uid: string): boolean | undefined {
        try {
            const row = this.db.prepare(`
                SELECT owner_student_uid
                FROM groups
                WHERE id = ?
            `).get(group_id) as { owner_student_uid: string } | undefined;
            if (row) {
                if (row.owner_student_uid === student_uid) {
                    return true;
                } else {
                    return false;
                }
            }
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
        maxStudents?: number
    } {
        try {
            // Получаем информацию о группе
            const groupInfo = this.db.prepare(`
                SELECT g.max_students, 
                    COUNT(gs.id) as current_students
                FROM groups g
                LEFT JOIN group_students gs ON g.id = gs.group_id AND gs.is_active = 1
                WHERE g.id = ?
                GROUP BY g.id
            `).get(group_id) as { max_students: number; current_students: number } | undefined;

            if (!groupInfo) {
                return {
                    canAdd: false,
                    error: 'Group not found',
                    maxStudents: 0
                };
            }

            const { max_students, current_students } = groupInfo;

            if (current_students >= max_students) {
                return {
                    canAdd: false,
                    error: `Group is full. Current: ${current_students}, Max: ${max_students}`,
                    maxStudents: max_students
                };
            }

            return {
                canAdd: true,
                maxStudents: max_students
            };

        } catch (error) {
            console.error('Error checking group capacity:', error);
            return {
                canAdd: false,
                error: 'Error checking group capacity',
                maxStudents: 0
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
            WHERE group_id = ? AND join_hash = ?
        `).get(group_id, join_hash);

            return (row as GroupStudent) || null;
        } catch (error) {
            console.error('Error getting student data by join hash:', error);
            return null;
        }
    }

    public setJoinHash(student_uid: string, joinHash: string): boolean {
        try {
            if (!joinHash) {
                return false;
            }

            const stmt = this.db.prepare(`
            UPDATE group_students
            SET join_hash = ?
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