import { AccountServiceInstance, GroupServiceInstance } from "../services";
import { Request, Response } from 'express';


export class GroupController {
    constructor() {
    }

    async getAllStudentRecordsUIDs(req: Request, res: Response) {
        try {
            const { account_uid, group_uid } = req.body;

            if (!account_uid || !group_uid) {
                return res.status(400).json({
                    success: false,
                    error: "account_uid and group_uid are required"
                });
            }

            const account = AccountServiceInstance.findByUID(account_uid);
            if (!account) {
                return res.status(404).json({
                    success: false,
                    error: "Account not found"
                });
            }

            const group = GroupServiceInstance.getGroupDataByUID(group_uid);
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: "Group not found"
                });
            }

            const isOwner = GroupServiceInstance.isOwner(group.id, account.id);
            if (!isOwner) {
                return res.status(403).json({
                    success: false,
                    error: "Not the owner of this group"
                });
            }

            const studentsUids = GroupServiceInstance.getAllStudentRecordsUIDs(group.id);
            if (studentsUids) {
                return res.json({
                    success: true,
                    data: studentsUids
                });
            }
            return res.json({
                success: true,
                data: []
            })


        } catch (error) {
            console.error('Error getting student records:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }

    async getAll(req: Request, res: Response) {
        try {
            const groups = GroupServiceInstance.getAll();
            return res.json({ success: true, data: groups });
        } catch (error) {
            console.error('Error getting accounts:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }

    async createGroup(req: Request, res: Response) {
        try {
            const {
                account_uid,
                owner_student_uid,
                encrypted_group_key,
                encrypted_group_iv,
                group_data_iv,
                max_students,
                group_name,
                students,
                // {
                //   student_uid: string;
                //   index: string;
                //   encrypted_grade_key: { key: string; iv: string }
                // }
                group_type,
            } = req.body;

            // ===== 1. БАЗОВАЯ ВАЛИДАЦИЯ =====
            if (!account_uid) {
                return res.status(400).json({ success: false, error: "account_uid is required" });
            }

            if (!encrypted_group_key || !encrypted_group_iv) {
                return res.status(400).json({
                    success: false,
                    error: "encrypted_group_key and encrypted_group_iv are required"
                });
            }

            if (!Array.isArray(students) || students.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: "students array is required"
                });
            }

            if (!max_students || max_students !== students.length) {
                return res.status(400).json({
                    success: false,
                    error: "max_students must equal students.length"
                });
            }

            // ===== 2. ПРОВЕРКА СТУДЕНТОВ =====
            const studentUIDs: string[] = [];

            for (const s of students) {
                if (!s.student_uid) {
                    return res.status(400).json({
                        success: false,
                        error: "student_uid is required for each student"
                    });
                }

                if (
                    !s.encrypted_grade_key ||
                    !s.encrypted_grade_key.key ||
                    !s.encrypted_grade_key.iv
                ) {
                    return res.status(400).json({
                        success: false,
                        error: `encrypted_grade_key.key and iv are required for student ${s.student_uid}`
                    });
                }

                studentUIDs.push(s.student_uid);
            }

            // ===== 3. УНИКАЛЬНОСТЬ student_uid =====
            const uniqueUIDs = new Set(studentUIDs);
            if (uniqueUIDs.size !== studentUIDs.length) {
                return res.status(400).json({
                    success: false,
                    error: "students contain duplicate student_uid"
                });
            }

            // ===== 4. ВЛАДЕЛЕЦ ДОЛЖЕН БЫТЬ В СПИСКЕ =====
            if (!studentUIDs.includes(owner_student_uid)) {
                return res.status(400).json({
                    success: false,
                    error: "owner_student_uid must be included in students"
                });
            }

            // ===== 5. АККАУНТ =====
            const account = AccountServiceInstance.findByUID(account_uid);
            if (!account) {
                return res.status(404).json({
                    success: false,
                    error: "Account not found"
                });
            }

            // ===== 6. СОЗДАНИЕ ГРУППЫ =====
            const result = GroupServiceInstance.createGroup({
                owner_account_id: account.id,
                owner_student_uid,
                encrypted_group_key,
                encrypted_group_iv,
                group_data_iv,
                max_students,
                group_name,
                group_type,
                students
            });

            if (!result) {
                return res.status(500).json({
                    success: false,
                    error: "Failed to create group"
                });
            }

            const group = GroupServiceInstance.getGroupDataByUID(result.group_uid);

            return res.status(201).json({
                success: true,
                message: "Group created successfully",
                group: {
                    uid: group?.group_uid,
                    name: group?.group_name,
                    type: group?.group_type,
                    max_students: group?.max_students,
                    created_at: group?.created_at
                }
            });

        } catch (error) {
            console.error('Error in createGroup:', error);
            return res.status(500).json({
                success: false,
                error: "Internal server error"
            });
        }
    }



    async getAllGroupsUID(req: Request, res: Response) {
        try {
            const { account_uid } = req.body;

            if (!account_uid) {
                return res.status(400).json({
                    success: false,
                    error: "account_uid is required"
                });
            }

            const account = AccountServiceInstance.findByUID(account_uid);
            if (!account) {
                return res.status(404).json({
                    success: false,
                    error: "Account not found"
                });
            }

            const groups = AccountServiceInstance.getGroupsUIDs(account.id);

            return res.json({
                success: true,
                groups: groups
            });

        } catch (error) {
            console.error('Error in getAllGroupsUID:', error);
            return res.status(500).json({
                success: false,
                error: "Internal server error"
            });
        }
    }

    async getGroupPublicData(req: Request, res: Response) {
        try {
            const { account_uid, group_uid } = req.body;

            if (!account_uid || !group_uid) {
                return res.status(400).json({
                    success: false,
                    error: "account_uid and group_uid are required"
                });
            }

            const group = AccountServiceInstance.isOwnGroupByUID(account_uid, group_uid);
            if (group) {
                return res.json({
                    success: true,
                    group: {
                        uid: group.group_uid,
                        name: group.group_name,
                        type: group.group_type,
                        description: group.description,
                        academic_year: group.academic_year,
                        semester: group.semester,
                        created_at: group.created_at,
                        max_students: group.max_students,
                    }
                });
            } else {
                return res.status(403).json({
                    success: false,
                    error: "Access denied or group not found"
                });
            }

        } catch (error) {
            console.error('Error in getGroupPublicData:', error);
            return res.status(500).json({
                success: false,
                error: "Internal server error"
            });
        }
    }
}