// context/GroupContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../hook/useAuth";
import { GroupServiceInstance } from "../api/services/groupService";
import { decryptWithPrivateKey, decryptWithGroupKey } from "../api/services/cryptoService";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager";

export const GroupContext = createContext(null);

export const GroupProvider = ({ children }) => {
    const { groupId } = useParams(); // group UID
    const auth = useAuth();

    const [state, setState] = useState({
        currentGroup: null,

        student_uid: null,
        subgroup_index: null,
        isModerator: false,

        groupKey: null,
        gradeKey: null,

        grades: [],
        ModeratorStudentsData: [],

        loading: false,
        error: null,
    });

    // ========================================
    // 🔹 Найти группу из AuthContext
    // ========================================
    const resolveCurrentGroup = useCallback(() => {
        if (!auth.groupsLoaded) return null;
        return auth.groups.find(g => g.group_uid === groupId) || null;
    }, [auth.groups, auth.groupsLoaded, groupId]);

    // ========================================
    // 🔹 Загрузка студентов (только для модератора)
    // ========================================
    const loadModeratorStudents = useCallback(async (group_key) => {
        try {
            const response = await GroupServiceInstance.getAllStudents(groupId);

            if (!response.success) return [];

            const students = await Promise.all(
                response.data.map(async (student) => {
                    // если студент разрешён → расшифровать gradeKey
                    if (student.moderator_grade_key && student.moderator_grade_iv && group_key) {
                        const decryptedKey = await decryptWithGroupKey(
                            student.moderator_grade_key,
                            student.moderator_grade_iv,
                            group_key
                        );

                        return {
                            ...student,
                            gradeKey: decryptedKey,
                        };
                    }

                    return student;
                })
            );

            return students;
        } catch (err) {
            console.error("Moderator students load error:", err);
            return [];
        }
    }, [groupId, state.groupKey]);


    // ========================================
    // 🔹 Загрузка group session
    // ========================================
    const loadGroupSession = useCallback(async (uid) => {
        try {
            setState(prev => ({ ...prev, loading: true, error: null }));

            const response = await GroupServiceInstance.checkInGroup(uid);

            if (!response.success) {
                throw new Error(response.error || "Нет доступа к группе");
            }

            const data = response.data;

            // 🔐 Расшифровка ключей
            const decryptedGroupKey = data.moderator_group_key
                ? await decryptWithPrivateKey(data.moderator_group_key, auth.privateKey)
                : null;

            const decryptedGradeKey = data.grade_key
                ? await decryptWithPrivateKey(data.grade_key, auth.privateKey)
                : null;

            let moderatorStudents = [];

            // 🔥 если модератор → грузим студентов
            if (data.is_moderator) {
                moderatorStudents = await loadModeratorStudents(decryptedGroupKey);

                // ========================================
                // 🔹 Подмешиваем локальные имена студентов
                // ========================================
                try {
                    const localGroupData = await DatabaseManager.get("data", uid);

                    if (localGroupData?.students?.length) {
                        const nameMap = new Map(
                            localGroupData.students.map(s => [s.uid, s.name])
                        );

                        moderatorStudents = moderatorStudents.map(student => ({
                            ...student,
                            name: nameMap.get(student.student_uid) || null
                        }));
                    }
                } catch (err) {
                    console.warn("Local student names load failed:", err);
                }

                console.log(moderatorStudents);
            }


            setState({
                currentGroup: resolveCurrentGroup(),

                student_uid: data.student_uid,
                subgroup_index: data.subgroup_index,
                isModerator: data.is_moderator,

                groupKey: decryptedGroupKey,
                gradeKey: decryptedGradeKey,

                grades: [],
                ModeratorStudentsData: moderatorStudents,

                loading: false,
                error: null,
            });
        } catch (e) {
            console.error("Group session error:", e);
            setState(prev => ({
                ...prev,
                loading: false,
                error: e.message,
            }));
        }
    }, [auth.privateKey, resolveCurrentGroup, loadModeratorStudents]);

    // ========================================
    // 🔹 При смене группы
    // ========================================
    useEffect(() => {
        if (!groupId) return;
        if (!auth.isUnlocked) return;
        if (!auth.privateKey) return;

        if (state.currentGroup?.group_uid === groupId) return;

        loadGroupSession(groupId);
    }, [groupId, auth.isUnlocked, auth.privateKey, loadGroupSession, state.currentGroup]);

    return (
        <GroupContext.Provider value={state}>
            {children}
        </GroupContext.Provider>
    );
};

export const useGroup = () => {
    const ctx = useContext(GroupContext);
    if (!ctx) throw new Error("useGroup must be used inside GroupProvider");
    return ctx;
};
