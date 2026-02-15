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

export const AuthContext = createContext(null);

// ========================================
// 🔐 Расшифровка ключей
// ========================================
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

// ========================================
// 🔹 Статусы сессии
// ========================================
const SESSION_STATUS = {
    OK: "OK",
    NO_TOKEN: "NO_TOKEN",
    INVALID: "INVALID",
    NOT_COMPLETED: "NOT_COMPLETED",
    NEED_PASSWORD: "NEED_PASSWORD",
    ERROR: "ERROR",
};

// ========================================
// 🔹 PROVIDER
// ========================================
export const AuthProvider = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const initRef = useRef(false); // 🔥 предотвращает повторный initialize

    const [authState, setAuthState] = useState({
        initialized: false,
        isAuthenticated: false,
        isUnlocked: false,
        token: null,

        publicKey: null,
        privateKey: null,
        privateKeyEncrypted: null,
        iv: null,
        salt: null,

        username: null,
    });

    // ========================================
    // 🔹 Получить redirect из URL
    // ========================================
    const getRedirectTarget = useCallback(() => {
        const params = new URLSearchParams(location.search);
        let redirect = params.get("redirect");

        if (!redirect) return "/account";

        // Убираем лишние слеши в начале
        redirect = redirect.replace(/^\/+/, '');

        // Если redirect пустой после очистки, используем account
        if (!redirect) return "/account";

        // Всегда добавляем слеш в начале
        return `/${redirect}`;
    }, [location.search]);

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

            if (!sessionCheck?.data) {
                return { status: SESSION_STATUS.INVALID };
            }

            const {
                publicKey,
                privateKey: privateKeyEncrypted,
                iv,
                salt,
                is_completed,
                username,
            } = sessionCheck.data;

            if (!is_completed) {
                return { status: SESSION_STATUS.NOT_COMPLETED };
            }

            const device_id = await DatabaseManager.get("keys", "device_id");
            const device_key = await DatabaseManager.get("keys", "device_key");

            setAuthState(prev => ({
                ...prev,
                initialized: true,
                isAuthenticated: true,
                token,
                publicKey,
                privateKeyEncrypted,
                iv,
                salt,
                username,
            }));

            // 🔥 restore не должен знать про unlock state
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
    // 🔓 Разблокировка ключа + SPA редирект
    // ========================================
    const unlockPassword = useCallback(
        async (password) => {
            try {
                const privateKey = await decryptKeys({
                    privateKeyEncrypted: authState.privateKeyEncrypted,
                    iv: authState.iv,
                    salt: authState.salt,
                    password,
                });

                if (!privateKey) return false;

                setAuthState(prev => ({
                    ...prev,
                    privateKey,
                    isUnlocked: true,
                }));

                // 🔥 redirect после unlock
                const target = getRedirectTarget();

                // Убеждаемся, что путь начинается с /
                const redirectPath = target.startsWith('/') ? target : `/${target}`;

                // Используем navigate с правильным путем
                navigate(redirectPath, { replace: true });

                return true;
            } catch (e) {
                console.error("Ошибка unlockPassword:", e);
                return false;
            }
        },
        [authState.privateKeyEncrypted, authState.iv, authState.salt, navigate, getRedirectTarget]
    );

    // ========================================
    // 🔄 Initialize
    // ========================================
    const initialize = useCallback(async () => {
        const result = await restoreSession();

        const params = new URLSearchParams(location.search);
        const currentMode = params.get("mode");

        const goTo = (url) => {
            // Убеждаемся, что URL начинается с /
            const path = url.startsWith('/') ? url : `/${url}`;
            navigate(path, { replace: true });
        };

        switch (result.status) {
            case SESSION_STATUS.NO_TOKEN:
            case SESSION_STATUS.INVALID:
            case SESSION_STATUS.ERROR:
                if (location.pathname !== "/login") {
                    goTo("/login");
                }
                break;

            case SESSION_STATUS.NOT_COMPLETED:
                if (location.pathname !== "/login" || currentMode !== "create") {
                    goTo("/login?mode=create");
                }
                break;

            case SESSION_STATUS.NEED_PASSWORD:
                if (location.pathname !== "/login" || currentMode !== "password") {
                    goTo("/login?mode=password");
                }
                break;

            case SESSION_STATUS.OK:
            default:
                break;
        }
    }, [restoreSession, navigate, location.pathname, location.search]);

    // ========================================
    // 🔹 INIT ON START (один раз)
    // ========================================
    useEffect(() => {
        if (initRef.current) return;
        initRef.current = true;
        initialize();
    }, [initialize]);

    // ========================================
    // 🔄 Refresh (ручной)
    // ========================================
    const refresh = useCallback(async () => {
        await initialize();
    }, [initialize]);

    // ========================================
    const value = useMemo(
        () => ({
            ...authState,
            refresh,
            unlockPassword,
        }),
        [authState, refresh, unlockPassword]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};