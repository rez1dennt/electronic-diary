// groupService.ts
import * as crypto from './cryptoService';
import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { Group, GroupStudent } from '../types';

export class GroupService {
    private db: Pool;

    constructor(db: Pool) {
        this.db = db;
    }

    /** Создает новую группу и добавляет студентов */
    public async createGroup(params: {
        id: number;
        owner_student_uid: string;
        max_students: number;
        group_name?: string;
        group_type?: string;
        college_id?: number | null;
        students: string[];
    }): Promise<Group | null> {
        const {
            id,
            owner_student_uid,
            max_students,
            group_name = "",
            group_type = "study",
            college_id = null,
            students,
        } = params;

        if (!Array.isArray(students) || students.length === 0) {
            console.error("Students array is required");
            return null;
        }

        if (!students.includes(owner_student_uid)) {
            console.error("Owner student must be in students list");
            return null;
        }

        const public_key = await this.getAccountPublicKey(id);
        if (!public_key) {
            console.error("Public key not found for owner");
            return null;
        }

        const conn = await this.db.getConnection();
        try {
            await conn.beginTransaction();

            const group_uid = crypto.generateUUID();
            const groupKey = crypto.generateGroupKey();

            const serverEncrypted = crypto.encryptWithServerKey(groupKey);
            const group_key_server = serverEncrypted.encrypted.toString("base64");
            const group_key_iv = serverEncrypted.iv.toString("base64");
            const moderator_group_key = crypto
                .encryptWithPublicKey(groupKey, public_key)
                .toString("base64");

            const [groupResult] = await conn.execute<ResultSetHeader>(
                `
                INSERT INTO \`groups\` (
                    group_uid, group_name, group_type, college_id, group_key_server, group_key_iv, max_students, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            `,
                [
                    group_uid,
                    group_name,
                    group_type,
                    college_id,
                    group_key_server,
                    group_key_iv,
                    max_students,
                ],
            );

            const group_id = (groupResult as ResultSetHeader).insertId;

            // Добавляем связь с аккаунтом владельца
            await conn.execute(
                `
                INSERT INTO group_accounts (account_id, group_id, joined_at)
                VALUES (?, ?, NOW())
            `,
                [id, group_id],
            );

            // Добавляем студентов
            for (const student of students) {
                const isOwner = student === owner_student_uid;
                const gradeKey = crypto.generateGroupKey();

                // Шифруем gradeKey групповым ключом
                const encryptedGroupKeyForStudent = crypto
                    .encryptWithGroupKey(gradeKey, groupKey)
                    .encrypted.toString("base64");
                const iv = crypto
                    .encryptWithGroupKey(gradeKey, groupKey)
                    .iv.toString("base64");

                await conn.execute(
                    `
                    INSERT INTO group_students (
                        group_id, account_id, student_uid, moderator_group_key, grade_key,
                        moderator_grade_key, moderator_grade_iv, is_moderator, status, added_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
                `,
                    [
                        group_id,
                        isOwner ? id : null,
                        student,
                        isOwner ? moderator_group_key : "",
                        "", // grade_key пустой для всех студентов
                        encryptedGroupKeyForStudent,
                        iv,
                        isOwner ? 1 : 0,
                        isOwner ? "active" : "EMPTY",
                    ],
                );
            }

            await conn.commit();

            const [rows] = await conn.execute<RowDataPacket[]>(
                `SELECT * FROM \`groups\` WHERE id = ?`,
                [group_id],
            );
            return (rows[0] as Group) || null;
        } catch (err) {
            await conn.rollback();
            console.error("Error creating group:", err);
            return null;
        } finally {
            conn.release();
        }
    }

    /** Получение публичного ключа аккаунта */
    public async getAccountPublicKey(account_id: number): Promise<string | null> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
                SELECT public_key FROM accounts WHERE id = ?
            `,
                [account_id],
            );
            return (rows[0]?.public_key as string) || null;
        } catch (err) {
            console.error("Error fetching account public key:", err);
            return null;
        }
    }

    /** Проверка, является ли студент владельцем группы */
    public async isOwner(
        group_id: number,
        student_uid: string,
    ): Promise<boolean> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
                SELECT is_moderator FROM group_students
                WHERE group_id = ? AND student_uid = ?
            `,
                [group_id, student_uid],
            );
            return rows.length > 0 ? Boolean(rows[0].is_moderator) : false;
        } catch (err) {
            console.error(err);
            return false;
        }
    }

    /** Получение группы по ID */
    public async getGroupDataByID(group_id: number): Promise<Group | null> {
        const [rows] = await this.db.execute<RowDataPacket[]>(
            `SELECT * FROM \`groups\` WHERE id = ?`,
            [group_id],
        );
        return (rows[0] as Group) || null;
    }

    /** Получение группы по UID */
    public async getGroupDataByUID(group_uid: string): Promise<Group | null> {
        const [rows] = await this.db.execute<RowDataPacket[]>(
            `SELECT * FROM \`groups\` WHERE group_uid = ?`,
            [group_uid],
        );
        return (rows[0] as Group) || null;
    }

    /** Получение всех студентов группы */
    public async getAllStudentRecordsUIDs(group_id: number): Promise<string[]> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
                SELECT student_uid FROM group_students WHERE group_id = ?
            `,
                [group_id],
            );
            return rows.map((r) => r.student_uid);
        } catch (err) {
            console.error(err);
            return [];
        }
    }

    /** Проверка, можно ли добавить нового студента */
    public async canAddStudentToGroup(group_id: number): Promise<{
        canAdd: boolean;
        error?: string;
        maxStudents?: number;
        currentActive?: number;
        availableSlots?: number;
    }> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
                SELECT 
                    g.max_students, 
                    COUNT(CASE WHEN gs.account_id IS NOT NULL AND gs.is_active = 1 THEN 1 END) as current_active_students
                FROM \`groups\` g
                LEFT JOIN group_students gs ON g.id = gs.group_id
                WHERE g.id = ?
                GROUP BY g.id
            `,
                [group_id],
            );

            if (!rows[0])
                return {
                    canAdd: false,
                    error: "Group not found",
                    maxStudents: 0,
                    currentActive: 0,
                    availableSlots: 0,
                };

            const max_students = rows[0].max_students;
            const current_active = rows[0].current_active_students;
            const available = max_students - current_active;

            return {
                canAdd: available > 0,
                maxStudents: max_students,
                currentActive: current_active,
                availableSlots: available,
                error: available <= 0 ? "Group is full" : undefined,
            };
        } catch (err) {
            console.error("Error checking group capacity:", err);
            return {
                canAdd: false,
                maxStudents: 0,
                currentActive: 0,
                availableSlots: 0,
                error: "Error checking group capacity",
            };
        }
    }

    /** Добавление существующего аккаунта к студенту группы */
    public async addStudentAccount(
        group_id: number,
        student_uid: string,
        account_id: number,
    ): Promise<boolean> {
        const conn = await this.db.getConnection();
        try {
            await conn.beginTransaction();

            const [studentRows] = await conn.execute<RowDataPacket[]>(
                `
                SELECT id, account_id, status, moderator_grade_key, moderator_grade_iv 
                FROM group_students WHERE group_id = ? AND student_uid = ?
            `,
                [group_id, student_uid],
            );

            if (studentRows.length === 0) throw new Error("Student not found");
            const student = studentRows[0];

            if (student.account_id) throw new Error("Student already linked");

            const publicKey = await this.getAccountPublicKey(account_id);
            if (!publicKey) throw new Error("Account public key not found");

            // TODO: Дешифровка grade_key + шифрование для нового студента
            // Вставляем ссылку
            await conn.execute(
                `
                UPDATE group_students 
                SET account_id = ?, status = 'active', joinHash = NULL
                WHERE id = ?
            `,
                [account_id, student.id],
            );

            await conn.execute(
                `
                INSERT IGNORE INTO group_accounts (account_id, group_id, joined_at)
                VALUES (?, ?, NOW())
            `,
                [account_id, group_id],
            );

            await conn.commit();
            return true;
        } catch (err) {
            await conn.rollback();
            console.error("Error adding student account:", err);
            return false;
        } finally {
            conn.release();
        }
    }

    /** Получение всех студентов */
    public async getAllStudents(): Promise<GroupStudent[]> {
        const [rows] = await this.db.execute<RowDataPacket[]>(
            `SELECT * FROM group_students`,
        );
        return rows as GroupStudent[];
    }

    /** Устанавливает joinHash студенту */
    public async setJoinHash(
        student_uid: string,
        joinHash: string,
    ): Promise<boolean> {
        try {
            const [res] = await this.db.execute<ResultSetHeader>(
                `
                UPDATE group_students SET joinHash = ? WHERE student_uid = ?
            `,
                [joinHash, student_uid],
            );
            return (res.affectedRows || 0) > 0;
        } catch (err) {
            console.error(err);
            return false;
        }
    }

    /** Проверка, состоит ли аккаунт в группе */
    public async isAccountInGroup(
        group_id: number,
        account_id: number,
    ): Promise<boolean> {
        const [rows] = await this.db.execute<RowDataPacket[]>(
            `
            SELECT id FROM group_accounts WHERE group_id = ? AND account_id = ?
        `,
            [group_id, account_id],
        );
        return rows.length > 0;
    }

    /** Получение всех групп */
    public async getAll(): Promise<Group[]> {
        const [rows] = await this.db.execute<RowDataPacket[]>(
            `SELECT * FROM \`groups\``,
        );
        return rows as Group[];
    }

    /**
     * Получает данные студента в группе
     * getStudentData(req.group.id, req.user.id)
     */
    public async getStudentData(
        group_id: number,
        account_id: number,
    ): Promise<GroupStudent | null> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
                SELECT * FROM group_students 
                WHERE group_id = ? AND account_id = ?
            `,
                [group_id, account_id],
            );

            return (rows[0] as GroupStudent) || null;
        } catch (err) {
            console.error("Error getting student data:", err);
            return null;
        }
    }

    /**
     * Устанавливает статус студента
     * setStatus(group.id, student.student_uid, 'invite')
     */
    public async setStatus(
        group_id: number,
        student_uid: string,
        status: string,
    ): Promise<boolean> {
        try {
            const validStatuses = [
                "active",
                "inactive",
                "pending",
                "invite",
                "banned",
                "EMPTY",
            ];
            if (!validStatuses.includes(status)) {
                console.error("Invalid status:", status);
                return false;
            }

            const [res] = await this.db.execute<ResultSetHeader>(
                `
                UPDATE group_students 
                SET status = ?
                WHERE group_id = ? AND student_uid = ?
            `,
                [status, group_id, student_uid],
            );

            return (res.affectedRows || 0) > 0;
        } catch (err) {
            console.error("Error setting student status:", err);
            return false;
        }
    }

    /**
     * Получает данные студента по joinHash
     * getStudentDataByJoinHash(group.id, join_hash)
     */
    public async getStudentDataByJoinHash(
        group_id: number,
        join_hash: string,
    ): Promise<{
        success: boolean;
        student?: GroupStudent;
        error?: string;
    }> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
                SELECT * FROM group_students 
                WHERE group_id = ? AND joinHash = ?
            `,
                [group_id, join_hash],
            );

            if (rows.length === 0) {
                return {
                    success: false,
                    error: "Student not found or invalid join hash",
                };
            }

            const student = rows[0] as GroupStudent;

            return {
                success: true,
                student,
            };
        } catch (err) {
            console.error("Error getting student data by join hash:", err);
            return {
                success: false,
                error: "Internal server error",
            };
        }
    }

    /**
     * Получает список всех групп аккаунта
     * Возвращает полную информацию о группах
     */
    public async getGroupList(account_id: number): Promise<Group[]> {
        const connection = await this.db.getConnection();

        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                `
            SELECT g.*
            FROM \`groups\` g
            INNER JOIN group_accounts ga ON g.id = ga.group_id
            WHERE ga.account_id = ?
            AND g.is_active = 1
            ORDER BY ga.joined_at DESC
            `,
                [account_id],
            );

            return rows as Group[];
        } catch (err) {
            console.error("Error fetching group list:", err);
            return [];
        } finally {
            connection.release();
        }
    }
}
