"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupService = void 0;
// groupService.ts
const crypto = __importStar(require("./cryptoService"));
class GroupService {
    constructor(db) {
        this.db = db;
    }
    /** Создает новую группу и добавляет студентов */
    /** Создает новую группу и добавляет студентов + подгруппы */
    async createGroup(params) {
        const { id, owner_student_uid, max_students, group_name = "", group_type = "study", college_id = null, students, subgroups, } = params;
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
            const [groupResult] = await conn.execute(`
            INSERT INTO \`groups\` (
                group_uid, group_name, group_type, college_id,
                group_key_server, group_key_iv, max_students, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `, [
                group_uid,
                group_name,
                group_type,
                college_id,
                group_key_server,
                group_key_iv,
                max_students,
            ]);
            const group_id = groupResult.insertId;
            // связь аккаунта с группой
            await conn.execute(`INSERT INTO group_accounts (account_id, group_id, joined_at)
             VALUES (?, ?, NOW())`, [id, group_id]);
            // ===============================
            // 2. Создаем подгруппы
            // ===============================
            const subgroupIndexToId = new Map();
            for (const subgroup of subgroups) {
                const [res] = await conn.execute(`
                INSERT INTO subgroups (group_id, subgroup_uid, name)
                VALUES (?, ?, ?)
                `, [group_id, subgroup.index, subgroup.name]);
                subgroupIndexToId.set(subgroup.index, res.insertId);
            }
            // ===============================
            // 3. Добавляем студентов
            // ===============================
            for (const student of students) {
                const { uid, subgroup_index } = student;
                const isOwner = uid === owner_student_uid;
                const subgroup_id = subgroupIndexToId.get(subgroup_index) ?? null;
                const gradeKey = crypto.generateGroupKey();
                const encGradeKeyByGroup = crypto.encryptWithGroupKey(gradeKey, groupKey);
                const encGradeKeyByPublic = crypto
                    .encryptWithPublicKey(gradeKey, public_key)
                    .toString("base64");
                const encryptedGroupKeyForStudent = encGradeKeyByGroup.encrypted.toString("base64");
                const iv = encGradeKeyByGroup.iv.toString("base64");
                await conn.execute(`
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
            `, [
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
                ]);
            }
            await conn.commit();
            const [rows] = await conn.execute(`SELECT * FROM \`groups\` WHERE id = ?`, [group_id]);
            return rows[0] || null;
        }
        catch (err) {
            await conn.rollback();
            console.error("Error creating group:", err);
            return null;
        }
        finally {
            conn.release();
        }
    }
    /** Получение публичного ключа аккаунта */
    async getAccountPublicKey(account_id) {
        try {
            const [rows] = await this.db.execute(`
                SELECT public_key FROM accounts WHERE id = ?
            `, [account_id]);
            return rows[0]?.public_key || null;
        }
        catch (err) {
            console.error("Error fetching account public key:", err);
            return null;
        }
    }
    /** Получение студента по student_uid */
    async getStudentByUID(student_uid) {
        try {
            const [rows] = await this.db.execute(`
            SELECT * FROM group_students 
            WHERE student_uid = ?
            LIMIT 1
            `, [student_uid]);
            if (rows.length === 0)
                return null;
            return rows[0];
        }
        catch (err) {
            console.error("Error fetching student by UID:", err);
            return null;
        }
    }
    async getStudentByID(student_id) {
        try {
            const [rows] = await this.db.execute(`
            SELECT * FROM group_students 
            WHERE id = ?
            LIMIT 1
            `, [student_id]);
            if (rows.length === 0)
                return null;
            return rows[0];
        }
        catch (err) {
            console.error("Error fetching student by UID:", err);
            return null;
        }
    }
    async getStudentByAccountID(account_id) {
        try {
            const [rows] = await this.db.execute(`
            SELECT * FROM group_students 
            WHERE account_id = ?
            LIMIT 1
            `, [account_id]);
            if (rows.length === 0)
                return null;
            return rows[0];
        }
        catch (err) {
            console.error("Error fetching student by UID:", err);
            return null;
        }
    }
    /** Проверка, является ли студент владельцем группы */
    async isModerator(student_id) {
        try {
            const [rows] = await this.db.execute(`
                    SELECT is_moderator FROM group_students
                    WHERE id = ?
                `, [student_id]);
            return rows.length > 0 ? Boolean(rows[0].is_moderator) : false;
        }
        catch (err) {
            console.error(err);
            return false;
        }
    }
    async getGroupStudentsForModerator(group_id, moderator_student_id) {
        const conn = await this.db.getConnection();
        try {
            // 🔹 Получаем allowedStudents модератора
            const [modRows] = await conn.execute(`
            SELECT allowed_students
            FROM group_students
            WHERE id = ?
            `, [moderator_student_id]);
            const allowedStudents = modRows[0]?.allowedStudents
                ? JSON.parse(modRows[0].allowedStudents)
                : [];
            // 🔹 Получаем всех студентов группы
            const [rows] = await conn.execute(`
            SELECT 
                gs.id,
                gs.student_uid,
                sg.subgroup_uid AS subgroup_index,
                gs.moderator_grade_key,
                gs.moderator_grade_iv
            FROM group_students gs
            LEFT JOIN subgroups sg ON sg.id = gs.subgroup_id
            WHERE gs.group_id = ?
            `, [group_id]);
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
        }
        catch (err) {
            console.error("Error getting group students:", err);
            return [];
        }
        finally {
            conn.release();
        }
    }
    /** Получение группы по ID */
    async getGroupDataByID(group_id) {
        const [rows] = await this.db.execute(`SELECT * FROM \`groups\` WHERE id = ?`, [group_id]);
        return rows[0] || null;
    }
    /** Получение группы по UID */
    async getGroupDataByUID(group_uid) {
        const [rows] = await this.db.execute(`SELECT * FROM \`groups\` WHERE group_uid = ?`, [group_uid]);
        return rows[0] || null;
    }
    /** Получение всех студентов группы */
    async getAllStudentRecordsUIDs(group_id) {
        try {
            const [rows] = await this.db.execute(`
                SELECT student_uid FROM group_students WHERE group_id = ?
            `, [group_id]);
            return rows.map((r) => r.student_uid);
        }
        catch (err) {
            console.error(err);
            return [];
        }
    }
    /** Проверка, можно ли добавить нового студента */
    async canAddStudentToGroup(group_id) {
        try {
            const [rows] = await this.db.execute(`
                SELECT 
                    g.max_students, 
                    COUNT(CASE WHEN gs.account_id IS NOT NULL AND gs.is_active = 1 THEN 1 END) as current_active_students
                FROM \`groups\` g
                LEFT JOIN group_students gs ON g.id = gs.group_id
                WHERE g.id = ?
                GROUP BY g.id
            `, [group_id]);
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
        }
        catch (err) {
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
    async addStudentAccount(group_id, student_uid, account_id) {
        const conn = await this.db.getConnection();
        try {
            await conn.beginTransaction();
            const [studentRows] = await conn.execute(`
                SELECT id, account_id, status, moderator_grade_key, moderator_grade_iv 
                FROM group_students WHERE group_id = ? AND student_uid = ?
            `, [group_id, student_uid]);
            if (studentRows.length === 0)
                throw new Error("Student not found");
            const student = studentRows[0];
            if (student.account_id)
                throw new Error("Student already linked");
            const publicKey = await this.getAccountPublicKey(account_id);
            if (!publicKey)
                throw new Error("Account public key not found");
            // TODO: Дешифровка grade_key + шифрование для нового студента
            // Вставляем ссылку
            await conn.execute(`
                UPDATE group_students 
                SET account_id = ?, status = 'active', join_hash = NULL
                WHERE id = ?
            `, [account_id, student.id]);
            await conn.execute(`
                INSERT IGNORE INTO group_accounts (account_id, group_id, joined_at)
                VALUES (?, ?, NOW())
            `, [account_id, group_id]);
            await conn.commit();
            return true;
        }
        catch (err) {
            await conn.rollback();
            console.error("Error adding student account:", err);
            return false;
        }
        finally {
            conn.release();
        }
    }
    /** Получение всех студентов */
    async getAllStudents() {
        const [rows] = await this.db.execute(`SELECT * FROM group_students`);
        return rows;
    }
    /** Устанавливает joinHash студенту */
    async setJoinHash(student_uid, joinHash) {
        try {
            const [res] = await this.db.execute(`
                UPDATE group_students SET join_hash = ? WHERE student_uid = ?
            `, [joinHash, student_uid]);
            return (res.affectedRows || 0) > 0;
        }
        catch (err) {
            console.error(err);
            return false;
        }
    }
    /** Проверка, состоит ли аккаунт в группе */
    async isAccountInGroup(group_id, account_id) {
        const [rows] = await this.db.execute(`
            SELECT id FROM group_accounts WHERE group_id = ? AND account_id = ?
        `, [group_id, account_id]);
        return rows.length > 0;
    }
    /** Получение всех групп */
    async getAll() {
        const [rows] = await this.db.execute(`SELECT * FROM \`groups\``);
        return rows;
    }
    /**
     * Получает данные студента в группе
     * getStudentData(req.group.id, req.user.id)
     */
    async getStudentData(group_id, account_id) {
        try {
            const [rows] = await this.db.execute(`
                SELECT * FROM group_students 
                WHERE group_id = ? AND account_id = ?
            `, [group_id, account_id]);
            return rows[0] || null;
        }
        catch (err) {
            console.error("Error getting student data:", err);
            return null;
        }
    }
    /**
     * Устанавливает статус студента
     * setStatus(group.id, student.student_uid, 'invite')
     */
    async setStatus(group_id, student_uid, status) {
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
            const [res] = await this.db.execute(`
                UPDATE group_students 
                SET status = ?
                WHERE group_id = ? AND student_uid = ?
            `, [status, group_id, student_uid]);
            return (res.affectedRows || 0) > 0;
        }
        catch (err) {
            console.error("Error setting student status:", err);
            return false;
        }
    }
    /**
     * Получает данные студента по joinHash
     * getStudentDataByJoinHash(group.id, join_hash)
     */
    async getStudentDataByJoinHash(group_id, join_hash) {
        try {
            const [rows] = await this.db.execute(`
                SELECT * FROM group_students 
                WHERE group_id = ? AND join_hash = ?
            `, [group_id, join_hash]);
            if (rows.length === 0) {
                return {
                    success: false,
                    error: "Student not found or invalid join hash",
                };
            }
            const student = rows[0];
            return {
                success: true,
                student,
            };
        }
        catch (err) {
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
    async getGroupList(account_id) {
        const connection = await this.db.getConnection();
        try {
            const [rows] = await connection.execute(`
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
            `, [account_id]);
            // 🔥 Группируем в структуру
            const groupsMap = new Map();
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
        }
        catch (err) {
            console.error("Error fetching group list:", err);
            return [];
        }
        finally {
            connection.release();
        }
    }
    async checkInGroup(account_id, group_id) {
        const conn = await this.db.getConnection();
        try {
            const [rows] = await conn.execute(`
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
            `, [group_id, account_id]);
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
        }
        catch (err) {
            console.error("Error in checkInGroup:", err);
            return {
                success: false,
                error: "Internal server error",
            };
        }
        finally {
            conn.release();
        }
    }
}
exports.GroupService = GroupService;
