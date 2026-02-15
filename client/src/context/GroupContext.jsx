// context/GroupContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../hook/useAuth";
import { GroupServiceInstance } from "../api/services/groupService";

export const GroupContext = createContext(null);

export const GroupProvider = ({ children }) => {
    const { groupId } = useParams();
    const auth = useAuth();

    const [state, setState] = useState({
        groups: [],
        currentGroup: null,
        membership: null,
        loading: false,
        error: null,
    });

    // ========================================
    // 🔹 Загрузка списка групп пользователя
    // ========================================
    const loadGroups = useCallback(async () => {
        try {
            setState(prev => ({ ...prev, loading: true }));

            // 🔥 TODO: запрос на сервер
            const response = await GroupServiceInstance.getGroupList();

            if (!response.success) throw new Error("Не удалось загрузить группы");

            setState(prev => ({
                ...prev,
                groups: response.groups,
                loading: false,
            }));
        } catch (e) {
            console.error(e);
            setState(prev => ({
                ...prev,
                loading: false,
                error: e.message,
            }));
        }
    }, [auth.token]);

    // ========================================
    // 🔹 Проверка членства + загрузка данных группы
    // ========================================
    const loadGroupMembership = useCallback(async (id) => {
        try {
            setState(prev => ({ ...prev, loading: true }));

            // 🔥 TODO: запрос на сервер
            // const response = await GroupServiceInstance.checkMembership(id, auth.token);

            const response = {
                success: true,
                group: { groupId: id, groupName: "Dev Team", groupType: "work" },
                membership: {
                    role: "admin",
                    joinedAt: "2024-01-01",
                },
            };

            if (!response.success) {
                throw new Error("Пользователь не состоит в группе");
            }

            setState(prev => ({
                ...prev,
                currentGroup: response.group,
                membership: response.membership,
                loading: false,
            }));
        } catch (e) {
            console.error(e);
            setState(prev => ({
                ...prev,
                loading: false,
                error: e.message,
            }));
        }
    }, [auth.token]);

    // ========================================
    // 🔹 Запуск после готовности Auth
    // ========================================
    useEffect(() => {
        if (!auth.initialized || !auth.isAuthenticated || !auth.isUnlocked) return;

        loadGroups();
    }, [auth.initialized, auth.isAuthenticated, auth.isUnlocked, loadGroups]);

    // ========================================
    // 🔹 При переходе в конкретную группу
    // ========================================
    useEffect(() => {
        if (!groupId) return;
        if (!auth.isUnlocked) return;

        loadGroupMembership(groupId);
    }, [groupId, auth.isUnlocked, loadGroupMembership]);

    // ========================================
    const value = {
        ...state,
        reloadGroups: loadGroups,
    };

    return <GroupContext.Provider value={value}>{children}</GroupContext.Provider>;
};

export const useGroup = () => {
    const ctx = useContext(GroupContext);
    if (!ctx) throw new Error("useGroup must be used inside GroupProvider");
    return ctx;
};
