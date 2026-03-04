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
    /** Создает новую группу и добавляет студентов + подгруппы */
    public async createGroup(params: {
        id: number;
        owner_student_uid: string;
        max_students: number;
        group_name?: string;
        group_type?: string;
        college_id?: number | null;
        students: { uid: string; subgroup_index: number }[];
        subgroups: { name: string; index: number }[];
    }): Promise<Group | null> {
        const {
            id,
            owner_student_uid,
            max_students,
            group_name = "",
            group_type = "study",
            college_id = null,
            students,
            subgroups,
        } = params;

        if (!Array.isArray(students) || students.length === 0) {
            console.error("Students array is required");
            return null;
        }

        if (!students.some((s) => s.uid === owner_student_uid)) {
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

            // ===============================
            // 1. Создаем группу
            // ===============================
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
                group_uid, group_name, group_type, college_id,
                group_key_server, group_key_iv, max_students, created_at, updated_at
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

            // связь аккаунта с группой
            await conn.execute(
                `INSERT INTO group_accounts (account_id, group_id, joined_at)
             VALUES (?, ?, NOW())`,
                [id, group_id],
            );

            // ===============================
            // 2. Создаем подгруппы
            // ===============================
            const subgroupIndexToId = new Map<number, number>();

            for (const subgroup of subgroups) {
                const [res] = await conn.execute<ResultSetHeader>(
                    `
                INSERT INTO subgroups (group_id, subgroup_uid, name)
                VALUES (?, ?, ?)
                `,
                    [group_id, subgroup.index, subgroup.name],
                );

                subgroupIndexToId.set(
                    subgroup.index,
                    (res as ResultSetHeader).insertId,
                );
            }

            // ===============================
            // 3. Добавляем студентов
            // ===============================
            for (const student of students) {
                const { uid, subgroup_index } = student;

                const isOwner = uid === owner_student_uid;
                const subgroup_id = subgroupIndexToId.get(subgroup_index) ?? null;

                const gradeKey = crypto.generateGroupKey();
                const encGradeKeyByGroup = crypto.encryptWithGroupKey(
                    gradeKey,
                    groupKey,
                );
                const encGradeKeyByPublic = crypto
                    .encryptWithPublicKey(gradeKey, public_key)
                    .toString("base64");

                const encryptedGroupKeyForStudent =
                    encGradeKeyByGroup.encrypted.toString("base64");
                const iv = encGradeKeyByGroup.iv.toString("base64");

                await conn.execute(
                    `
                INSERT INTO group_students (
                    group_id,
                    account_id,
                    student_uid,
                    subgroup_id,
                    moderator_group_key,
                    grade_key,
                    moderator_grade_key,
                    moderator_grade_iv,
                    is_moderator,
                    status,
                    added_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
            `,
                    [
                        group_id,
                        isOwner ? id : null,
                        uid,
                        subgroup_id,
                        isOwner ? moderator_group_key : "",
                        isOwner ? encGradeKeyByPublic : "",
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

    /** Получение студента по student_uid */
    public async getStudentByUID(
        student_uid: string,
    ): Promise<GroupStudent | null> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
            SELECT * FROM group_students 
            WHERE student_uid = ?
            LIMIT 1
            `,
                [student_uid],
            );

            if (rows.length === 0) return null;

            return rows[0] as GroupStudent;
        } catch (err) {
            console.error("Error fetching student by UID:", err);
            return null;
        }
    }

    public async getStudentByID(
        student_id: number,
    ): Promise<GroupStudent | null> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
            SELECT * FROM group_students 
            WHERE id = ?
            LIMIT 1
            `,
                [student_id],
            );

            if (rows.length === 0) return null;

            return rows[0] as GroupStudent;
        } catch (err) {
            console.error("Error fetching student by UID:", err);
            return null;
        }
    }

    public async getStudentByAccountID(
        account_id: number,
    ): Promise<GroupStudent | null> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
            SELECT * FROM group_students 
            WHERE account_id = ?
            LIMIT 1
            `,
                [account_id],
            );

            if (rows.length === 0) return null;

            return rows[0] as GroupStudent;
        } catch (err) {
            console.error("Error fetching student by UID:", err);
            return null;
        }
    }

    /** Проверка, является ли студент владельцем группы */
    public async isModerator(student_id: number): Promise<boolean> {
        try {
            const [rows] = await this.db.execute<RowDataPacket[]>(
                `
                    SELECT is_moderator FROM group_students
                    WHERE id = ?
                `,
                [student_id],
            );
            return rows.length > 0 ? Boolean(rows[0].is_moderator) : false;
        } catch (err) {
            console.error(err);
            return false;
        }
    }

    public async getGroupStudentsForModerator(
        group_id: number,
        moderator_student_id: number,
    ): Promise<any[]> {
        const conn = await this.db.getConnection();

        try {
            // 🔹 Получаем allowedStudents модератора
            const [modRows] = await conn.execute<RowDataPacket[]>(
                `
            SELECT allowed_students
            FROM group_students
            WHERE id = ?
            `,
                [moderator_student_id],
            );

            const allowedStudents: number[] = modRows[0]?.allowedStudents
                ? JSON.parse(modRows[0].allowedStudents)
                : [];

            // 🔹 Получаем всех студентов группы
            const [rows] = await conn.execute<RowDataPacket[]>(
                `
            SELECT 
                gs.id,
                gs.student_uid,
                sg.subgroup_uid AS subgroup_index,
                gs.moderator_grade_key,
                gs.moderator_grade_iv
            FROM group_students gs
            LEFT JOIN subgroups sg ON sg.id = gs.subgroup_id
            WHERE gs.group_id = ?
            `,
                [group_id],
            );

            return rows.map((row) => {
                const isAllowed = allowedStudents.includes(row.id);

                return {
                    student_uid: row.student_uid,
                    subgroup_index: row.subgroup_index ?? null,

                    ...(isAllowed && {
                        moderator_grade_key: row.moderator_grade_key,
                        moderator_grade_iv: row.moderator_grade_iv,
                    }),
                };
            });
        } catch (err) {
            console.error("Error getting group students:", err);
            return [];
        } finally {
            conn.release();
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
                SET account_id = ?, status = 'active', join_hash = NULL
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
                UPDATE group_students SET join_hash = ? WHERE student_uid = ?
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
                WHERE group_id = ? AND join_hash = ?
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
    public async getGroupList(account_id: number): Promise<any[]> {
        const connection = await this.db.getConnection();

        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                `
            SELECT 
                g.*,
                sg.name AS subgroup_name,
                sg.subgroup_uid AS subgroup_index
            FROM \`groups\` g
            INNER JOIN group_accounts ga ON g.id = ga.group_id
            LEFT JOIN subgroups sg ON sg.group_id = g.id
            WHERE ga.account_id = ?
            AND g.is_active = 1
            ORDER BY ga.joined_at DESC, sg.subgroup_uid ASC
            `,
                [account_id],
            );

            // 🔥 Группируем в структуру
            const groupsMap = new Map<number, any>();

            for (const row of rows) {
                if (!groupsMap.has(row.id)) {
                    groupsMap.set(row.id, {
                        ...row,
                        subgroups: [],
                    });
                }

                if (row.subgroup_name) {
                    groupsMap.get(row.id).subgroups.push({
                        name: row.subgroup_name,
                        index: row.subgroup_index,
                    });
                }
            }

            return Array.from(groupsMap.values());
        } catch (err) {
            console.error("Error fetching group list:", err);
            return [];
        } finally {
            connection.release();
        }
    }

    public async checkInGroup(account_id: number, group_id: number) {
        const conn = await this.db.getConnection();

        try {
            const [rows] = await conn.execute<RowDataPacket[]>(
                `
            SELECT 
                gs.student_uid,
                sg.subgroup_uid AS subgroup_index,
                gs.grade_key,
                gs.moderator_grade_key,
                gs.moderator_grade_iv,
                gs.moderator_group_key,
                gs.is_moderator
            FROM group_students gs
            LEFT JOIN subgroups sg ON sg.id = gs.subgroup_id
            WHERE gs.group_id = ? AND gs.account_id = ?
            LIMIT 1
            `,
                [group_id, account_id],
            );

            if (rows.length === 0) {
                return {
                    success: false,
                    error: "Student record not found",
                };
            }

            const student = rows[0];

            return {
                success: true,
                data: {
                    student_uid: student.student_uid,
                    subgroup_index: student.subgroup_index ?? null,
                    is_moderator: Boolean(student.is_moderator),

                    // 🔐 ключи (зашифрованные)
                    grade_key: student.grade_key,
                    moderator_grade_key: student.moderator_grade_key,
                    moderator_grade_iv: student.moderator_grade_iv,
                    moderator_group_key: student.moderator_group_key,
                },
            };
        } catch (err) {
            console.error("Error in checkInGroup:", err);
            return {
                success: false,
                error: "Internal server error",
            };
        } finally {
            conn.release();
        }
    }
}
