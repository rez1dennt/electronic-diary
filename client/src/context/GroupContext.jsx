// context/GroupContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../hook/useAuth";
import { useGroupNavigation } from "./GroupNavigationContext.jsx";
import { GroupServiceInstance } from "../api/services/groupService";
import { DisciplineServiceInstance } from "../api/services/disciplineService";
import { GradesServiceInstance } from "../api/services/gradesService";
import { DocumentServiceInstance } from "../api/services/documentService"
import { decryptWithPrivateKey, decryptWithGroupKey } from "../api/services/cryptoService";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager";

export const GroupContext = createContext(null);

// =========================
// 🧠 Утилита: без дублей
// =========================
const mergeGrades = (oldGrades, newGrades) => {
    const map = new Map();
    [...oldGrades, ...newGrades].filter(Boolean).forEach(g => {
        const key = `${g.student_uid}_${g.date}_${g.discipline_uid}`;
        map.set(key, g);
    });
    return Array.from(map.values());
};

export const GroupProvider = ({ children }) => {
    const { groupId } = useParams();
    const auth = useAuth();
    const groupNavigation = useGroupNavigation();
    const markGroupLoading = groupNavigation?.markGroupLoading;
    const markGroupReady = groupNavigation?.markGroupReady;
    const markGroupFailed = groupNavigation?.markGroupFailed;

    const [state, setState] = useState({
        currentGroup: null,

        student_uid: null,
        subgroup_index: null,
        isModerator: false,

        groupKey: null,
        gradeKey: null,

        grades: [],
        documents: [],

        disciplines: [],
        ModeratorStudentsData: [],

        loading: false,
        isReady: false,
        error: null,
    });

    const upsertDocument = useCallback((document) => {
        if (!document) return;

        setState(prev => {
            const exists = prev.documents.some(
                item => item.type === document.type && item.uid === document.uid
            );

            return {
                ...prev,
                documents: exists
                    ? prev.documents.map(item =>
                        item.type === document.type && item.uid === document.uid
                            ? document
                            : item
                    )
                    : [...prev.documents, document],
            };
        });
    }, []);

    const removeDocument = useCallback((itemsToRemove) => {
        const nextItems = Array.isArray(itemsToRemove)
            ? itemsToRemove
            : [itemsToRemove];

        const normalizedItems = nextItems.filter(Boolean);
        if (normalizedItems.length === 0) return;

        setState((prev) => ({
            ...prev,
            documents: prev.documents.filter((item) =>
                !normalizedItems.some((target) =>
                    target.uid === item.uid &&
                    (!target.type || target.type === item.type)
                )
            ),
        }));
    }, []);

    const upsertDisciplines = useCallback((disciplinesToAdd) => {
        if (!Array.isArray(disciplinesToAdd) || disciplinesToAdd.length === 0) return;

        setState(prev => {
            const nextDisciplines = [...prev.disciplines];

            disciplinesToAdd.forEach((discipline) => {
                if (!discipline) return;

                const disciplineKey =
                    discipline.discipline_uid || discipline.uid || discipline.id || discipline.name;

                const existingIndex = nextDisciplines.findIndex((item) => {
                    const itemKey =
                        item?.discipline_uid || item?.uid || item?.id || item?.name;
                    return itemKey === disciplineKey;
                });

                if (existingIndex >= 0) {
                    nextDisciplines[existingIndex] = discipline;
                } else {
                    nextDisciplines.push(discipline);
                }
            });

            return {
                ...prev,
                disciplines: nextDisciplines,
            };
        });
    }, []);

    const upsertGrades = useCallback((gradesToAdd) => {
        const nextGrades = Array.isArray(gradesToAdd) ? gradesToAdd : [gradesToAdd];
        if (nextGrades.filter(Boolean).length === 0) return;

        setState(prev => ({
            ...prev,
            grades: mergeGrades(prev.grades, nextGrades),
        }));
    }, []);

    // ========================================
    // 🔹 Найти группу из AuthContext
    // ========================================
    const resolveCurrentGroup = useCallback(() => {
        if (!auth.groupsLoaded) return null;
        return auth.groups.find(g => g.group_uid === groupId) || null;
    }, [auth.groups, auth.groupsLoaded, groupId]);

    // ========================================
    // 🔹 Загрузка студентов (для модератора)
    // ========================================
    const loadModeratorStudents = useCallback(async (group_key) => {
        try {
            const response = await GroupServiceInstance.getAllStudents(groupId);
            if (!response.success) return [];

            const students = await Promise.all(
                response.data.map(async (student) => {
                    if (student.moderator_grade_key && student.moderator_grade_iv && group_key) {
                        const decryptedKey = await decryptWithGroupKey(
                            student.moderator_grade_key,
                            student.moderator_grade_iv,
                            group_key
                        );
                        return { ...student, gradeKey: decryptedKey };
                    }
                    return student;
                })
            );

            return students;
        } catch (err) {
            console.error("Moderator students load error:", err);
            return [];
        }
    }, [groupId]);

    // ========================================
    // 📥 ЗАГРУЗКА ОЦЕНОК (все в grades)
    // ========================================
    const loadGrades = useCallback(async ({
        date = null,
        discipline_uid = null,
        page = 0,
        per_page = 20
    } = {}) => {
        if (!state.currentGroup) return;

        // 🔹 Проверка: есть ли уже такие оценки в state
        const alreadyLoaded = state.grades.filter(Boolean).some(g =>
            (!date || g.date === date || g.date?.split("T")[0] === date) &&
            (!discipline_uid || g.discipline_uid === discipline_uid)
        );

        if (alreadyLoaded && page === 0) {
            // Если данные уже есть и мы запрашиваем первую страницу — не грузим
            return;
        }

        const group_uid = state.currentGroup.group_uid;

        try {
            setState(prev => ({ ...prev, loading: true }));

            const res = await GradesServiceInstance.getGrades(
                group_uid,
                state.isModerator ? "moderator" : "student",
                date,
                null,
                null,
                discipline_uid,
                page,
                per_page
            );

            if (!res?.success) {
                setState(prev => ({ ...prev, loading: false }));
                return;
            }

            const newGrades = Array.isArray(res.data)
                ? res.data.filter(Boolean)
                : [];

            setState(prev => ({
                ...prev,
                grades: page === 0
                    ? mergeGrades([], newGrades)
                    : mergeGrades(prev.grades, newGrades),
                loading: false
            }));

        } catch (err) {
            console.error("loadGrades error:", err);
            setState(prev => ({ ...prev, loading: false }));
        }

    }, [state.currentGroup, state.grades, state.isModerator]);

    // ========================================
    // 🔹 Загрузка group session
    // ========================================
    const loadGroupSession = useCallback(async (uid) => {
        try {
            setState(prev => ({ ...prev, loading: true, isReady: false, error: null }));
            markGroupLoading?.(uid);

            const response = await GroupServiceInstance.checkInGroup(uid);
            if (!response.success) throw new Error(response.error || "Нет доступа");

            const data = response.data;

            const decryptedGroupKey = data.moderator_group_key
                ? await decryptWithPrivateKey(data.moderator_group_key, auth.privateKey)
                : null;

            const decryptedGradeKey = data.grade_key
                ? await decryptWithPrivateKey(data.grade_key, auth.privateKey)
                : null;

            let moderatorStudents = [];

            if (data.is_moderator) {
                moderatorStudents = await loadModeratorStudents(decryptedGroupKey);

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
            }

            let groupDisciplines = [];
            try {
                const publicDisciplines = await DatabaseManager.get("data", "public_disciplines");
                if (!publicDisciplines || publicDisciplines.length === 0) {
                    await DisciplineServiceInstance.loadPublicDisciplines();
                }
                groupDisciplines = await DisciplineServiceInstance.getGroupDisciplines(uid);
            } catch (err) {
                console.warn("Discipline load error:", err);
            }

            // 📄 Загрузка документов группы
            let groupDocuments = [];
            try {
                const res = await DocumentServiceInstance.getDocuments(uid);
                if (res?.success) {
                    groupDocuments = res.data;
                }
            } catch (err) {
                console.warn("Documents load error:", err);
            }

            setState({
                currentGroup: resolveCurrentGroup(),

                student_uid: data.student_uid,
                subgroup_index: data.subgroup_index,
                isModerator: data.is_moderator,

                groupKey: decryptedGroupKey,
                gradeKey: decryptedGradeKey,

                grades: [],
                documents: groupDocuments,

                disciplines: groupDisciplines,
                ModeratorStudentsData: moderatorStudents,

                loading: false,
                isReady: true,
                error: null,
            });
            markGroupReady?.(uid, data.is_moderator);
        } catch (e) {
            console.error("Group session error:", e);
            markGroupFailed?.(uid);
            setState(prev => ({
                ...prev,
                loading: false,
                isReady: false,
                error: e.message,
            }));
        }
    }, [auth.privateKey, markGroupFailed, markGroupLoading, markGroupReady, resolveCurrentGroup, loadModeratorStudents]);

    // ========================================
    // 🔹 При смене группы
    // ========================================
    useEffect(() => {
        if (!groupId) return;
        if (!auth.isUnlocked) return;
        if (!auth.privateKey) return;

        if (state.currentGroup?.group_uid === groupId) return;

        markGroupLoading?.(groupId);
        loadGroupSession(groupId);
    }, [groupId, auth.isUnlocked, auth.privateKey, loadGroupSession, markGroupLoading, state.currentGroup]);

    return (
        <GroupContext.Provider value={{
            ...state,
            loadGroupSession,
            loadGrades,
            upsertGrades,
            upsertDocument,
            removeDocument,
            upsertDisciplines,
        }}>
            {children}
        </GroupContext.Provider>
    );
};

export const useGroup = () => {
    const ctx = useContext(GroupContext);
    if (!ctx) throw new Error("useGroup must be used inside GroupProvider");
    return ctx;
};
