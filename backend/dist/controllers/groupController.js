"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GroupController = void 0;
const services_1 = require("../services");
class GroupController {
    constructor() { }
    async getAll(req, res) {
        try {
            const groups = await services_1.GroupServiceInstance.getAll();
            return res.json({ success: true, data: groups });
        }
        catch (error) {
            console.error("Error getting accounts:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    async getAllStudents(req, res) {
        try {
            const groups = await services_1.GroupServiceInstance.getAllStudents();
            return res.json({ success: true, data: groups });
        }
        catch (error) {
            console.error("Error getting accounts:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    async createGroup(req, res) {
        try {
            const { owner_student_uid, max_students, group_name, group_type, college_id, students, // [{ uid, subgroup_index }]
            subgroups, // [{ name, index }]
             } = req.body;
            if (!req.user) {
                return res.status(400).json({
                    success: false,
                    error: "user is required",
                });
            }
            // ===============================
            // 1. БАЗОВАЯ ВАЛИДАЦИЯ
            // ===============================
            if (!Array.isArray(students) || students.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: "students array is required",
                });
            }
            if (!Array.isArray(subgroups)) {
                return res.status(400).json({
                    success: false,
                    error: "subgroups array is required",
                });
            }
            if (!max_students || max_students !== students.length) {
                return res.status(400).json({
                    success: false,
                    error: "max_students must equal students.length",
                });
            }
            // ===============================
            // 2. ПРОВЕРКА СТУДЕНТОВ
            // ===============================
            for (const s of students) {
                if (!s.uid || typeof s.subgroup_index !== "number") {
                    return res.status(400).json({
                        success: false,
                        error: "students must contain uid and subgroup_index",
                    });
                }
            }
            // ===============================
            // 3. УНИКАЛЬНОСТЬ UID
            // ===============================
            const uids = students.map((s) => s.uid);
            const uniqueUIDs = new Set(uids);
            if (uniqueUIDs.size !== uids.length) {
                return res.status(400).json({
                    success: false,
                    error: "students contain duplicate uid",
                });
            }
            // ===============================
            // 4. OWNER ДОЛЖЕН БЫТЬ В СПИСКЕ
            // ===============================
            if (!uids.includes(owner_student_uid)) {
                return res.status(400).json({
                    success: false,
                    error: "owner_student_uid must be included in students",
                });
            }
            // ===============================
            // 5. ПРОВЕРКА ПОДГРУПП
            // ===============================
            const subgroupIndexes = new Set(subgroups.map((sg) => sg.index));
            for (const student of students) {
                if (!subgroupIndexes.has(student.subgroup_index)) {
                    return res.status(400).json({
                        success: false,
                        error: `Invalid subgroup_index for student ${student.uid}`,
                    });
                }
            }
            // ===============================
            // 6. СОЗДАНИЕ ГРУППЫ
            // ===============================
            const result = await services_1.GroupServiceInstance.createGroup({
                id: req.user.id,
                owner_student_uid,
                max_students,
                group_name,
                group_type,
                college_id,
                students,
                subgroups,
            });
            if (!result) {
                return res.status(500).json({
                    success: false,
                    error: "Failed to create group",
                });
            }
            return res.status(201).json({
                success: true,
                message: "Group created successfully",
                group: {
                    uid: result.group_uid,
                    name: result.group_name,
                    type: result.group_type,
                    max_students: result.max_students,
                    created_at: result.created_at,
                },
            });
        }
        catch (error) {
            console.error("Error in createGroup:", error);
            return res.status(500).json({
                success: false,
                error: "Internal server error",
            });
        }
    }
    async getAllGroupsUID(req, res) {
        try {
            if (!req.user) {
                return res.status(400).json({
                    success: false,
                    error: "account_uid is required",
                });
            }
            const groups = await services_1.AccountServiceInstance.getGroupsUIDs(req.user.id);
            return res.json({
                success: true,
                groups: groups,
            });
        }
        catch (error) {
            console.error("Error in getAllGroupsUID:", error);
            return res.status(500).json({
                success: false,
                error: "Internal server error",
            });
        }
    }
    async getGroupPublicData(req, res) {
        try {
            if (!req.group) {
                return res.status(400).json({
                    success: false,
                    error: "group are required",
                });
            }
            if (!req.user) {
                return res.status(400).json({
                    success: false,
                    error: "user are required",
                });
            }
            return res.json({
                success: true,
                group: {
                    uid: req.group.group_uid,
                    name: req.group.group_name,
                    type: req.group.group_type,
                    description: req.group.description,
                    academic_year: req.group.academic_year,
                    semester: req.group.semester,
                    created_at: req.group.created_at,
                    max_students: req.group.max_students,
                },
            });
        }
        catch (error) {
            console.error("Error in getGroupPublicData:", error);
            return res.status(500).json({
                success: false,
                error: "Internal server error",
            });
        }
    }
    async getGroupList(req, res) {
        try {
            // 🔒 Проверка авторизации
            if (!req.user) {
                return res.status(400).json({
                    success: false,
                    error: "User is required",
                });
            }
            const groups = await services_1.GroupServiceInstance.getGroupList(req.user.id);
            // ✂️ Оставляем только нужные поля для клиента
            const result = groups.map((g) => ({
                group_uid: g.group_uid,
                group_name: g.group_name,
                group_type: g.group_type,
                subgroups: (g.subgroups || []).map((sg) => ({
                    name: sg.name,
                    index: sg.index, // subgroup_uid → index
                })),
            }));
            // ✅ Успешный ответ
            return res.json({
                success: true,
                groups: result,
            });
        }
        catch (error) {
            console.error("Error in getGroupList:", error);
            return res.status(500).json({
                success: false,
                error: "Internal server error",
            });
        }
    }
    async checkInGroup(req, res) {
        try {
            // 🔒 Проверка авторизации
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    error: "Authentication required",
                });
            }
            // 🔒 Проверка middleware groupAccess
            if (!req.group) {
                return res.status(400).json({
                    success: false,
                    error: "Group context missing",
                });
            }
            const result = await services_1.GroupServiceInstance.checkInGroup(req.user.id, req.group.id);
            if (!result.success) {
                return res.status(403).json(result);
            }
            // ✅ Успешный ответ
            return res.json({
                success: true,
                data: result.data,
            });
        }
        catch (error) {
            console.error("Error in checkInGroup:", error);
            return res.status(500).json({
                success: false,
                error: "Internal server error",
            });
        }
    }
    async getAllStudentRecordsUIDs(req, res) {
        try {
            if (!req.group || !req.user) {
                return res.status(400).json({
                    success: false,
                    error: "group and user are required",
                });
            }
            // 🔹 Получаем запись текущего студента
            const student = await services_1.GroupServiceInstance.getStudentData(req.group.id, req.user.id);
            if (!student) {
                return res.status(403).json({
                    success: false,
                    error: "Not a member of this group",
                });
            }
            // 🔒 Проверка: модератор ли
            const isModerator = await services_1.GroupServiceInstance.isModerator(student.id);
            if (!isModerator) {
                return res.status(403).json({
                    success: false,
                    error: "Only moderators can view students",
                });
            }
            // 🔹 Получаем список студентов с учетом allowedStudents
            const students = await services_1.GroupServiceInstance.getGroupStudentsForModerator(req.group.id, student.id);
            return res.json({
                success: true,
                data: students,
            });
        }
        catch (error) {
            console.error("Error getting student records:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
}
exports.GroupController = GroupController;
