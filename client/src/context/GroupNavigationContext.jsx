import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

const GroupNavigationContext = createContext(null);

export const GroupNavigationProvider = ({ children }) => {
    const [groupStateMap, setGroupStateMap] = useState({});

    const markGroupLoading = useCallback((groupId) => {
        if (!groupId) return;
        setGroupStateMap((prev) => {
            const current = prev[groupId];

            if (current?.ready === false && current?.isModerator === false) {
                return prev;
            }

            return {
                ...prev,
                [groupId]: {
                    ready: false,
                    isModerator: false,
                },
            };
        });
    }, []);

    const markGroupReady = useCallback((groupId, isModerator = false) => {
        if (!groupId) return;
        setGroupStateMap((prev) => {
            const current = prev[groupId];

            if (current?.ready === true && current?.isModerator === isModerator) {
                return prev;
            }

            return {
                ...prev,
                [groupId]: {
                    ready: true,
                    isModerator,
                },
            };
        });
    }, []);

    const markGroupFailed = useCallback((groupId) => {
        if (!groupId) return;
        setGroupStateMap((prev) => {
            const current = prev[groupId];

            if (current?.ready === false && current?.isModerator === false) {
                return prev;
            }

            return {
                ...prev,
                [groupId]: {
                    ready: false,
                    isModerator: false,
                },
            };
        });
    }, []);

    const isGroupReady = useCallback((groupId) => !!groupStateMap[groupId]?.ready, [groupStateMap]);
    const isGroupModerator = useCallback((groupId) => !!groupStateMap[groupId]?.isModerator, [groupStateMap]);

    const value = useMemo(() => ({
        markGroupLoading,
        markGroupReady,
        markGroupFailed,
        isGroupReady,
        isGroupModerator,
    }), [markGroupLoading, markGroupReady, markGroupFailed, isGroupReady, isGroupModerator]);

    return (
        <GroupNavigationContext.Provider value={value}>
            {children}
        </GroupNavigationContext.Provider>
    );
};

export const useGroupNavigation = () => useContext(GroupNavigationContext);
