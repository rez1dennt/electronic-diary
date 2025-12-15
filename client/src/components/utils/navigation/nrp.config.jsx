// utils/navigation/navigationConfig.jsx
import { NavigationRouterPlugin } from "./navigationRouterPlugin";
import { 
    HomeIcon, 
    JournalIcon, 
    SettingsIcon, 
    UserIcon,
    LockIcon
} from "../../ui/icons/icons";

// Регистрация контейнеров (блоков навигации)
NavigationRouterPlugin.registerContainer({
    id: 0,
    label: "Аккаунт",
    priority: 0
});

NavigationRouterPlugin.registerContainer({
    id: 1,
    label: "Группа",
    priority: 1
});

NavigationRouterPlugin.registerContainer({
    id: 2,
    label: "Администрирование",
    priority: 2
});

// ===== АККАУНТ =====
NavigationRouterPlugin.register({
    path: "/account",
    container: 0,
    index: 0,
    label: "Мой аккаунт",
    icon: <UserIcon />,
    group: "account"
});

NavigationRouterPlugin.register({
    path: "/settings",
    container: 0,
    index: 1,
    label: "Настройки",
    icon: <SettingsIcon />,
    group: "account"
});

// ===== ГРУППА: ОБЩЕЕ =====
NavigationRouterPlugin.register({
    path: /^\/group\/[^/]+\/?$/,
    container: 1,
    index: 0,
    label: "Главная",
    icon: <HomeIcon />,
    group: "group"
});

NavigationRouterPlugin.register({
    path: /^\/group\/[^/]+\/timetable/,
    container: 1,
    index: 1,
    label: "Расписание",
    icon: <LockIcon />,
    group: "group"
});

// ===== ГРУППА: МОДЕРАТОР =====
NavigationRouterPlugin.register({
    path: /^\/group\/[^/]+\/students/,
    container: 2,
    index: 0,
    label: "Студенты",
    icon: <UserIcon />,
    group: "moderator",
    access: (auth) => true
});

NavigationRouterPlugin.register({
    path: /^\/group\/[^/]+\/journal/,
    container: 2,
    index: 1,
    label: "Журнал",
    icon: <JournalIcon />,
    group: "moderator",
    access: (auth) => true
});

NavigationRouterPlugin.register({
    path: /^\/group\/[^/]+\/grades/,
    container: 2,
    index: 2,
    label: "Оценки",
    icon: <JournalIcon />,
    group: "moderator",
    access: (auth) => true
});