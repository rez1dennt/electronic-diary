import { InviteServiceInstance, GroupServiceInstance, AuthSessionServiceInstance, AccountServiceInstance } from "../services";
import { Request, Response } from 'express';

export class InviteController {
    constructor() {
    }

    async createInvite(req: Request, res: Response) {
        try {
            const { group_uid, students, session_token } = req.body;

            if (!group_uid || !students || !session_token) {
                return res.status(400).json({
                    message: "Invalid request"
                });
            }

            // Найти группу по uid
            const group = GroupServiceInstance.getGroupDataByUID(group_uid);
            if (!group) {
                return res.status(404).json({
                    message: "Group not found"
                });
            }

            // Проверка session и получение account_id
            const sessionValidation = AuthSessionServiceInstance.validateSession(session_token);
            if (!sessionValidation || !sessionValidation.account_id) {
                return res.status(401).json({
                    message: "Invalid session"
                });
            }
            const account_id = sessionValidation.account_id;

            // Получить student_uid текущего пользователя в группе
            const ownerStudent = GroupServiceInstance.getStudentData(group.id, account_id);
            if (!ownerStudent) {
                return res.status(403).json({
                    message: "You are not a member of this group"
                });
            }

            // Проверить что account_id владелец
            const isOwner = GroupServiceInstance.isOwner(group.id, ownerStudent.student_uid);
            if (!isOwner) {
                return res.status(403).json({
                    message: "Only group owner can create invites"
                });
            }

            // Получить все student_uid в группе
            const existingStudentUIDs = GroupServiceInstance.getAllStudentRecordsUIDs(group.id);

            // Пройти по students и проверить наличие uid в группе
            const validStudents = [];
            const invalidStudents = [];

            for (const student of students) {
                if (!student.uid || !student.join_hash) {
                    invalidStudents.push({
                        student,
                        reason: "Missing uid or join_hash"
                    });
                    continue;
                }

                // Проверяем, есть ли уже такой uid в группе
                if (existingStudentUIDs.includes(student.uid)) {
                    invalidStudents.push({
                        student_uid: student.uid,
                        reason: "Already in group"
                    });
                    continue;
                }

                validStudents.push(student);
            }

            if (validStudents.length === 0) {
                return res.status(400).json({
                    message: "No valid students to invite",
                    invalidStudents
                });
            }

            // Создать инвайты для каждого валидного студента
            const createdInvites = [];
            const failedInvites = [];

            for (const student of validStudents) {
                // Создаем инвайт - устанавливаем join_hash и статус invite
                const hashResult = GroupServiceInstance.setJoinHash(student.uid, student.join_hash);
                const statusResult = GroupServiceInstance.setStatus(group.id, student.uid, 'invite');
                
                if (hashResult && statusResult) {
                    createdInvites.push({
                        student_uid: student.uid,
                        join_hash: student.join_hash,
                        success: true
                    });
                } else {
                    failedInvites.push({
                        student_uid: student.uid,
                        reason: hashResult ? "Failed to set status" : "Failed to set join hash"
                    });
                }
            }

            return res.status(200).json({
                message: "Invites processed",
                group_uid,
                created: createdInvites.length,
                failed: failedInvites.length,
                created_invites: createdInvites,
                invalidStudents: invalidStudents.length > 0 ? invalidStudents : undefined,
                failedInvites: failedInvites.length > 0 ? failedInvites : undefined
            });

        } catch(error) {
            console.error('Error in createInvite:', error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }

    async validateInvite(req: Request, res: Response) {
        try {
            const { group_uid, join_hash, account_uid } = req.body;

            if (!group_uid || !join_hash || !account_uid) {
                return res.status(400).json({
                    message: "Missing required fields"
                });
            }

            // Найти группу
            const group = GroupServiceInstance.getGroupDataByUID(group_uid);
            if (!group) {
                return res.status(404).json({
                    message: "Group not found"
                });
            }

            // Найти студента по join_hash
            const student = GroupServiceInstance.getStudentDataByJoinHash(group.id, join_hash);
            if (!student) {
                return res.status(404).json({
                    message: "Invalid invite or invite expired"
                });
            }

            const account = AccountServiceInstance.findByUID(account_uid);

            if (!account) {
                return res.status(404).json({
                    message: "Account not found"
                });
            }

            // Добавить аккаунт к студенту
            const result = GroupServiceInstance.addStudentAccount(group.id, student.student_uid, account.id);
            
            if (!result) {
                return res.status(400).json({
                    message: "Failed to accept invite. The invite may have been used or is invalid"
                });
            }

            return res.status(200).json({
                message: "Invite accepted successfully",
                group_uid,
                group_name: group.group_name,
                student_uid: student.student_uid
            });

        } catch(error) {
            console.error('Error in validateInvite:', error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }

    async getAll(req: Request, res: Response) {
            try {
                const invites = InviteServiceInstance.getAll();
                return res.json({ success: true, data: invites });
            } catch (error) {
                console.error('Error getting accounts:', error);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Internal server error' 
                });
            }
        }
}