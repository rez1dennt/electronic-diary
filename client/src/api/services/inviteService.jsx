import { createInvite, checkInvite } from "../responces/invites";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";
import { generateHash, generateSalt } from "./cryptoService";

class InviteService {
    constructor() {
    }

    async createInvite({ group_uid, code }) {
        try {
            const students = await DatabaseManager.get("data", "students")

            if (!students) return {success: false}

            const studentsRecords = [];
            const salt = generateSalt();
            const codeHash = await generateHash(code, salt);
            
            for (const student of students) {
                
                const join_hash = await generateHash(code + (student.index + 1),  salt)

                studentsRecords.push({
                    student_uid: student.uid,
                    joinHash: join_hash,
                });
            }

            const res = await createInvite(group_uid, studentsRecords, codeHash, salt)
            if (res.success) {
                if (res.failed === 0) {
                    return {
                        success: true,
                        isFailed: false,
                        students: {...res.createdInvites},
                        token: res.token,
                        salt: salt
                    }
                }
                return {
                    success: true,
                    isFailed: true,
                    students: {...res.createdInvites},
                    failed: {...res.failedInvites},
                    token: res.token,
                    salt: salt
                }
                
            }
            return {
                success: false
            };

        } catch (error) {
            console.error("Error creating group:", error);
            throw error;
        }
    }

    async checkInvite({ token, join_hash, codeHash }) {

        try {

            if (!token || !join_hash || !codeHash) {
                return {
                    success: false
                }
            }

            const res = await checkInvite(token, join_hash, codeHash)
            console.log(res)

            if (res.success) {
                return {
                    success: true,
                }
            }

            return {
                success: false,
                message: res.message
            }

        } catch (error) {
            console.log(error)
            return {
                success: false,
            }
        }

    }

}

export const InviteServiceInstance = new InviteService();