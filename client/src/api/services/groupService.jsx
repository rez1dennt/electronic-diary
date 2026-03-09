import { createGroup, getAllStudents, checkInGroup, getGroupData, getGroupList, getStudentsUid } from "../responces/group";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";

class GroupService {
    constructor() {
    }

    async createGroup({
        owner_student_uid,
        max_students,
        students,
        subgroups,
        group_name = '',
        group_type = 'study'
    }) {
        try {

            const res = await createGroup({
                owner_student_uid,
                max_students,
                students,
                subgroups,
                group_name,
                group_type
            });

            if (res?.success) {
                return {
                    success: true,
                    group: { ...res.group }
                };
            }

            return { success: false };

        } catch (error) {
            console.error("Error creating group:", error);
            throw error;
        }
    }


    // async getAllGroups() {
    //     try {

    //         const response = await getAllGroups();
    //         console.log(response)

    //         if (response.success) {
    //             // await DatabaseManager.set("data", "groups_uid", response.groups)

    //             return {
    //                 success: true,
    //                 groups: response.groups
    //             }
    //         }
    //     } catch (error) {
    //         console.log(`Error ${error}`)
    //     }
    // }

    async getGroupList() {
        try {
            return await getGroupList();
        } catch (error) {
            console.log(`Error getGroupList ${error}`)
            return {
                success: false,
                groups: [],
            };
        }
    }

    async getGroupData(group_uid) {
        try {

            const response = await getGroupData(group_uid);
            console.log(response)

            if (response.success) {
                // await DatabaseManager.set("data", group_uid, response.group)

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
            if (!group_uid) {
                throw new Error("group_uid аутентификации не найден");
            }

            const res = getStudentsUid(group_uid);

            if (res) {
                // await DatabaseManager.set("data", "activeGroup_stu", { ...res.data })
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

    async checkInGroup(group_uid) {
        try {
            if (!group_uid) {
                throw new Error("group_uid аутентификации не найден");
            }

            const res = checkInGroup(group_uid);

            if (!res) {
                return {
                    success: false
                }
            }
            return res;

        } catch (error) {
            console.log("Error get students uid: ", error)
            return {
                success: false
            }
        }
    }

    async getAllStudents(group_uid) {
        try {
            if (!group_uid) {
                throw new Error("group_uid аутентификации не найден");
            }

            const res = getAllStudents(group_uid);

            if (!res) {
                return {
                    success: false
                }
            }
            return res;

        } catch (error) {
            console.log("Error get students uid: ", error)
            return {
                success: false
            }
        }
    }

}

export const GroupServiceInstance = new GroupService();
