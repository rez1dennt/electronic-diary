import { createContext, useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager";
import { GroupServiceInstance } from "../api/services/groupService";

const GroupContext = createContext(null);

export const GroupProvider = ({ children }) => {
    const { groupId } = useParams();
    const navigate = useNavigate();

    const [state, setState] = useState({
        group: null,
        loading: true,
        error: null,
    });

    useEffect(() => {
        if (!groupId) return;

        const loadGroup = async () => {
            try {
                // 1. пробуем IndexedDB
                const cached = await DatabaseManager.get("data", groupId);
                console.log(groupId)

                if (cached) {
                    setState({ group: cached, loading: false, error: null });
                    return;
                }

                // 2. грузим с сервера
                const response = await GroupServiceInstance.getGroupData(groupId);

                if (!response?.success) {
                    // navigate("/account", { replace: true });
                    return;
                }

                // 3. сохраняем
                await DatabaseManager.set("data", groupId, response.group);

                setState({
                    group: response.group,
                    loading: false,
                    error: null,
                });
            } catch (e) {
                console.error(e);
                // navigate("/account", { replace: true });
            }
        };

        loadGroup();
    }, [groupId]);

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
