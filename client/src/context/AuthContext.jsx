// context/AuthContext.jsx
import {
    createContext,
    useState,
    useEffect,
    useCallback,
    useMemo,
    useRef,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager";
import { SessionServiceInstance } from "../api/services/sessionService";
import { decryptPrivateKeyWithPassword } from "../api/services/cryptoService";
import { GroupServiceInstance } from "../api/services/groupService";

export const AuthContext = createContext(null);

const SESSION_STATUS = {
    OK: "OK",
    NO_TOKEN: "NO_TOKEN",
    INVALID: "INVALID",
    NOT_COMPLETED: "NOT_COMPLETED",
    NEED_PASSWORD: "NEED_PASSWORD",
    ERROR: "ERROR",
};

// 🔐 расшифровка ключей
const decryptKeys = async ({ privateKeyEncrypted, iv, salt, password }) => {
    try {
        if (!privateKeyEncrypted || !iv || !salt || !password) return null;

        return await decryptPrivateKeyWithPassword(
            privateKeyEncrypted,
            iv,
            password,
            salt
        );
    } catch (e) {
        console.error("Ошибка расшифровки ключа:", e);
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const initRef = useRef(false);
    const sessionKeysRef = useRef(null);

    const [authState, setAuthState] = useState({
        initialized: false,
        isAuthenticated: false,
        isUnlocked: false,
        isCompleted: false,
        token: null,
        username: null,

        publicKey: null,
        privateKey: null,
        privateKeyEncrypted: null,
        iv: null,
        salt: null,

        // 🔥 группы пользователя
        groups: [],
        groupsLoaded: false,
    });

    // ========================================
    // 🔹 Загрузка групп пользователя
    // ========================================
    const loadUserGroups = useCallback(async () => {
        try {
            const response = await GroupServiceInstance.getGroupList();

            if (!response?.success) {
                setAuthState(prev => ({
                    ...prev,
                    groups: [],
                    groupsLoaded: true,
                }));
                return false;
            }

            setAuthState(prev => ({
                ...prev,
                groups: response.groups,
                groupsLoaded: true,
            }));
            return true;
        } catch (e) {
            console.error("Ошибка загрузки групп:", e);
            setAuthState(prev => ({
                ...prev,
                groups: [],
                groupsLoaded: true,
            }));
            return false;
        }
    }, []);

    const normalizeRedirectTarget = useCallback((redirect) => {
        if (!redirect) return "/account";

        const normalized = `/${redirect.replace(/^\/+/, "")}`;

        if (
            normalized === "/login" ||
            normalized.startsWith("/login?")
        ) {
            return "/account";
        }

        return normalized;
    }, []);

    // ========================================
    // 🔹 Получить redirect из URL
    // ========================================
    const getRedirectTarget = useCallback(() => {
        const params = new URLSearchParams(location.search);
        return normalizeRedirectTarget(params.get("redirect"));
    }, [location.search, normalizeRedirectTarget]);

    // ========================================
    // 🔹 Восстановление сессии
    // ========================================
    const restoreSession = useCallback(async () => {
        try {
            const token = await DatabaseManager.get("keys", "session_token");

            if (!token || token === "-1") {
                return { status: SESSION_STATUS.NO_TOKEN };
            }

            const sessionCheck = await SessionServiceInstance.check(token);

            if (!sessionCheck.success) {
                await DatabaseManager.delete("keys", "session_token");
                return { status: SESSION_STATUS.NO_TOKEN };
            }

            const {
                publicKey,
                privateKey: privateKeyEncrypted,
                iv,
                salt,
                is_completed,
                username,
            } = sessionCheck.data;

            setAuthState(prev => ({
                ...prev,
                initialized: true,
                isAuthenticated: true,
                isUnlocked: false,
                isCompleted: Boolean(is_completed),
                token,
                publicKey,
                privateKey: null,
                privateKeyEncrypted,
                iv,
                salt,
                username,
                groups: [],
                groupsLoaded: false,
            }));

            if (!is_completed) {
                sessionKeysRef.current = null;
                return { status: SESSION_STATUS.NOT_COMPLETED };
            }

            sessionKeysRef.current = { privateKeyEncrypted, iv, salt };

            const device_id = await DatabaseManager.get("keys", "device_id");
            const device_key = await DatabaseManager.get("keys", "device_key");

            if (!device_id || !device_key) {
                return { status: SESSION_STATUS.NEED_PASSWORD };
            }

            return { status: SESSION_STATUS.OK };
        } catch (error) {
            console.error("Ошибка восстановления сессии:", error);
            return { status: SESSION_STATUS.ERROR };
        }
    }, []);

    // ========================================
    // 🔓 Разблокировка
    // ========================================
    const unlockPassword = useCallback(async (password) => {
        try {
            const keys = sessionKeysRef.current;
            if (!keys) return false;

            const privateKey = await decryptKeys({
                privateKeyEncrypted: keys.privateKeyEncrypted,
                iv: keys.iv,
                salt: keys.salt,
                password,
            });

            if (!privateKey) return false;

            setAuthState(prev => ({
                ...prev,
                privateKey,
                isUnlocked: true,
            }));

            // 🔥 загружаем группы после unlock
            await loadUserGroups();

            const target = getRedirectTarget();
            navigate(target, { replace: true });

            return true;
        } catch (e) {
            console.error("unlock error:", e);
            return false;
        }
    }, [navigate, getRedirectTarget, loadUserGroups]);

    const completeAccountSetup = useCallback(async ({
        username,
        publicKey,
        privateKeyEncrypted,
        iv,
        salt,
        password,
    }) => {
        sessionKeysRef.current = { privateKeyEncrypted, iv, salt };

        setAuthState(prev => ({
            ...prev,
            initialized: true,
            isAuthenticated: true,
            isUnlocked: false,
            isCompleted: true,
            username,
            publicKey,
            privateKey: null,
            privateKeyEncrypted,
            iv,
            salt,
        }));

        return unlockPassword(password);
    }, [unlockPassword]);

    // ========================================
    // 🔄 Initialize
    // ========================================
    const initialize = useCallback(async () => {
        const result = await restoreSession();

        const goTo = (url) => navigate(url, { replace: true });
        const goToAccount = (target = "/account") => {
            const safeTarget = normalizeRedirectTarget(target);

            if (safeTarget === "/account") {
                if (location.pathname !== "/account" || location.search) goTo("/account");
                return;
            }

            const encodedTarget = encodeURIComponent(safeTarget);
            const url = `/account?redirect=${encodedTarget}`;

            if (location.pathname !== "/account" || location.search !== `?redirect=${encodedTarget}`) {
                goTo(url);
            }
        };

        switch (result.status) {
            case SESSION_STATUS.NO_TOKEN:
            case SESSION_STATUS.INVALID:
            case SESSION_STATUS.ERROR:
                if (location.pathname !== "/login") goTo("/login");
                break;

            case SESSION_STATUS.NOT_COMPLETED:
                goToAccount();
                break;

            case SESSION_STATUS.NEED_PASSWORD: {
                const nextTarget =
                    location.pathname === "/account"
                        ? getRedirectTarget()
                        : location.pathname === "/login"
                            ? "/account"
                            : `${location.pathname}${location.search}`;
                goToAccount(nextTarget);
                break;
            }

            case SESSION_STATUS.OK:
            default:
                break;
        }
    }, [restoreSession, navigate, location.pathname, location.search, getRedirectTarget, normalizeRedirectTarget]);

    useEffect(() => {
        if (initRef.current) return;
        initRef.current = true;
        initialize();
    }, [initialize]);

    const refresh = useCallback(async () => {
        await initialize();
    }, [initialize]);

    const value = useMemo(() => ({
        ...authState,
        refresh,
        unlockPassword,
        completeAccountSetup,
        loadUserGroups,
    }), [authState, refresh, unlockPassword, completeAccountSetup, loadUserGroups]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
