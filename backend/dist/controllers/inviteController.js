"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InviteController = void 0;
const services_1 = require("../services");
class InviteController {
    constructor() {
    }
    async createInvite(req, res) {
        try {
            const { group_uid, students, codeHash, salt } = req.body;
            if (!req.user) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid request"
                });
            }
            if (!group_uid || !codeHash || !salt || !students) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid request"
                });
            }
            // Найти группу по uid
            const group = await services_1.GroupServiceInstance.getGroupDataByUID(group_uid);
            if (!group) {
                return res.status(404).json({
                    success: false,
                    message: "Group not found"
                });
            }
            // Получить student_uid текущего пользователя в группе
            const ownerStudent = await services_1.GroupServiceInstance.getStudentData(group.id, req.user.id);
            if (!ownerStudent) {
                return res.status(403).json({
                    success: false,
                    message: "You are not a member of this group"
                });
            }
            // Проверить что account_id владелец
            const isOwner = await services_1.GroupServiceInstance.isOwner(group.id, ownerStudent.student_uid);
            if (!isOwner) {
                return res.status(403).json({
                    success: false,
                    message: "Only group owner can create invites"
                });
            }
            // Получить все student_uid в группе
            const existingStudentUIDs = await services_1.GroupServiceInstance.getAllStudentRecordsUIDs(group.id);
            // Пройти по students и проверить наличие uid в группе
            const validStudents = [];
            const invalidStudents = [];
            for (const student of students) {
                if (!student.student_uid || !student.joinHash) {
                    invalidStudents.push({
                        student,
                        reason: "Missing uid or join_hash"
                    });
                    continue;
                }
                // Проверяем, есть ли уже такой uid в группе
                if (existingStudentUIDs.includes(student.student_uid)) {
                    validStudents.push({
                        student_uid: student.student_uid,
                        joinHash: student.joinHash,
                    });
                }
            }
            if (validStudents.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "No valid students to invite",
                    invalidStudents
                });
            }
            // Создать инвайты для каждого валидного студента
            const createdInvites = [];
            const failedInvites = [];
            for (const student of validStudents) {
                // Создаем инвайт - устанавливаем join_hash и статус invite
                if (student.joinHash) {
                    const hashResult = await services_1.GroupServiceInstance.setJoinHash(student.student_uid, student.joinHash);
                    const statusResult = await services_1.GroupServiceInstance.setStatus(group.id, student.student_uid, 'invite');
                    if (hashResult && statusResult) {
                        createdInvites.push({
                            student_uid: student.student_uid,
                            join_hash: student.joinHash,
                        });
                    }
                    else {
                        failedInvites.push({
                            student_uid: student.student_uid,
                            reason: hashResult ? "Failed to set status" : "Failed to set join hash"
                        });
                    }
                }
            }
            if (createdInvites.length > 0) {
                const invite = await services_1.InviteServiceInstance.createInvite(group.id, createdInvites.length, codeHash, salt);
                if (invite) {
                    return res.status(200).json({
                        success: true,
                        message: "Invites processed",
                        token: invite.token,
                        created: createdInvites.length,
                        failed: failedInvites.length,
                        created_invites: createdInvites,
                        invalidStudents: invalidStudents.length > 0 ? invalidStudents : undefined,
                        failedInvites: failedInvites.length > 0 ? failedInvites : undefined
                    });
                }
            }
            return res.status(500).json({
                success: false
            });
        }
        catch (error) {
            console.error('Error in createInvite:', error);
            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
    async validateInvite(req, res) {
        try {
            const { token, join_hash, codeHash } = req.body;
            if (!req.user) {
                return res.status(400).json({
                    success: false,
                    message: "account_not_found"
                });
            }
            if (!token || !join_hash || !codeHash) {
                return res.status(400).json({
                    success: false,
                    message: "Missing required fields: token, join_hash, and codeHash are required"
                });
            }
            // 1. Проверяем валидность инвайта
            const validation = await services_1.InviteServiceInstance.validateInvite(token);
            if (!validation.success) {
                return res.status(400).json({
                    success: false,
                    message: validation.message
                });
            }
            // 2. Получаем инвайт для информации о группе
            const invite = await services_1.InviteServiceInstance.getByToken(token);
            if (!invite || !invite.group_id) {
                return res.status(404).json({
                    success: false,
                    message: "Invite not found or expired"
                });
            }
            const isCorrectCode = await services_1.InviteServiceInstance.checkCode(invite.id, codeHash);
            if (!isCorrectCode) {
                return res.status(400).json({
                    success: false,
                    message: "invalid_code"
                });
            }
            // 3. Находим группу
            const group = await services_1.GroupServiceInstance.getGroupDataByID(invite.group_id);
            if (!group) {
                return res.status(404).json({
                    success: false,
                    message: "Group not found"
                });
            }
            // 4. Проверяем, не заполнена ли уже группа
            const capacityCheck = await services_1.GroupServiceInstance.canAddStudentToGroup(group.id);
            if (!capacityCheck.canAdd) {
                return res.status(400).json({
                    success: false,
                    message: capacityCheck.error || "Group is full"
                });
            }
            // 5. Находим студента по join_hash
            const studentResult = await services_1.GroupServiceInstance.getStudentDataByJoinHash(group.id, join_hash);
            if (!studentResult.success || !studentResult.student) {
                console.error(studentResult.error);
                return;
            }
            const student = studentResult.student;
            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: "Invalid join link. Please request a new invitation."
                });
            }
            // 6. Проверяем, не привязан ли уже аккаунт к этому студенту
            if (student.account_id !== null) {
                return res.status(400).json({
                    success: false,
                    message: "This invitation has already been used"
                });
            }
            // 8. Проверяем, не состоит ли уже аккаунт в этой группе
            const existingInGroup = await services_1.GroupServiceInstance.isAccountInGroup(group.id, req.user.id);
            if (existingInGroup) {
                return res.status(400).json({
                    success: false,
                    message: "You are already a member of this group"
                });
            }
            // 9. Привязываем аккаунт к студенту (ОСНОВНАЯ ОПЕРАЦИЯ)
            const result = await services_1.GroupServiceInstance.addStudentAccount(group.id, student.student_uid, req.user.id);
            if (!result) {
                return res.status(400).json({
                    success: false,
                    message: "Failed to accept invitation. Please try again."
                });
            }
            // 10. Увеличиваем счетчик использований инвайта
            await services_1.InviteServiceInstance.useInvite(invite.id);
            return res.status(200).json({
                success: true,
                message: "Successfully joined the group",
                group: {
                    uid: group.group_uid,
                    name: group.group_name,
                    type: group.group_type,
                    max_students: group.max_students
                },
                student: {
                    uid: student.student_uid,
                    role: student.is_moderator ? "moderator" : "student"
                }
            });
        }
        catch (error) {
            console.error('Error in validateInvite:', error);
            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
    async getAll(req, res) {
        try {
            const invites = await services_1.InviteServiceInstance.getAll();
            return res.json({ success: true, data: invites });
        }
        catch (error) {
            console.error('Error getting accounts:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
}
exports.InviteController = InviteController;
