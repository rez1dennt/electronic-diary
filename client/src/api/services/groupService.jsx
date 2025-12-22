import { createGroup, getAllGroups, getGroupData, getStudentsUid } from "../responces/group";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";
import { generateEncryptionKey, encryptKeyWithKey, } from "./cryptoService";

class GroupService {
    constructor() {
    }

    async createGroup({ owner_student_uid, max_students, students, group_name = '', group_type = 'study' }) {
        try {
            console.log({ owner_student_uid, max_students, students, group_name, group_type })
            // 1️⃣ Получаем UID старосты и его ключ аккаунта
            const owner_uid = await DatabaseManager.get("data", "username");
            const accountKeyHex = await DatabaseManager.get("keys", "account_key");

            if (!accountKeyHex) throw new Error("Account key not found");

            // 2️⃣ Генерируем ключ группы
            const groupKey = await generateEncryptionKey();
            const groupIVBytes = crypto.getRandomValues(new Uint8Array(12));
            const groupIVBase64 = btoa(String.fromCharCode(...groupIVBytes));

            // 3️⃣ Шифруем ключ группы ключом аккаунта старосты
            const encryptedGroup = await encryptKeyWithKey(groupKey.keyHex, accountKeyHex);

            // 4️⃣ Генерируем ключи для студентов и шифруем их ключом группы
            const studentsRecords = [];
            for (const student of students) {
                const studentKey = await generateEncryptionKey();
                const encryptedGrade = await encryptKeyWithKey(studentKey.keyHex, groupKey.keyHex);

                studentsRecords.push({
                    student_uid: student.uid,
                    index: student.index,
                    encrypted_grade_key: {
                        key: encryptedGrade.encryptedKey,
                        iv: encryptedGrade.iv
                    }
                });
            }

            // 5️⃣ Формируем объект для отправки на сервер
            const payload = {
                owner_uid,
                owner_student_uid,
                max_students,
                group_name,
                group_type,
                encrypted_group_key: encryptedGroup.encryptedKey,
                encrypted_group_iv: encryptedGroup.iv,
                group_data_iv: groupIVBase64,
                students: studentsRecords
            };

            const res = await createGroup(payload.owner_uid,
                payload.owner_student_uid,
                payload.encrypted_group_key,
                payload.encrypted_group_iv,
                payload.group_data_iv,
                payload.max_students,
                payload.group_name,
                payload.students,
                payload.group_type)
            if (res) {
                return {
                    success: true,
                    group: { ...res.group }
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

    async getAllGroups() {
        try {
            const uid = await DatabaseManager.get("data", "username");

            if (!uid) {
                throw new Error("uid аутентификации не найден");
            }

            const response = await getAllGroups(uid);
            console.log(response)

            if (response.success) {
                await DatabaseManager.set("data", "groups_uid", response.groups)

                return {
                    success: true,
                    groups: response.groups
                }
            }
        } catch (error) {
            console.log(`Error ${error}`)
        }
    }

    async getGroupData(group_uid) {
        try {
            const uid = await DatabaseManager.get("data", "username");

            if (!token) {
                throw new Error("Токен аутентификации не найден");
            }

            const response = await getGroupData(uid, group_uid);
            console.log(response)

            if (response.success) {
                await DatabaseManager.set("data", group_uid, response.group)

                return {
                    success: true,
                    groups: response.group
                }
            }
        } catch (error) {
            console.log(`Error ${error}`)
        }
    }

    async getStudentsUid(group_uid) {
        try {
            const uid = await DatabaseManager.get("data", "username");

            if (!uid) {
                throw new Error("uid аутентификации не найден");
            }
            if (!group_uid) {
                throw new Error("group_uid аутентификации не найден");
            }

            const res = getStudentsUid(uid, group_uid);

            if (res) {
                await DatabaseManager.set("data", "activeGroup_stu", { ...res.data })
                return {
                    success: true,
                    students: { ...res.data }
                }
            }
            return {
                success: false
            }

        } catch (error) {
            console.log("Error get students uid: ", error)
            return {
                success: false
            }
        }
    }

}

export const GroupServiceInstance = new GroupService();