import React from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "../button/button";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import { useAuth } from "../../../hook/useAuth.jsx";
import { 
    HomeIcon, 
    JournalIcon, 
    SettingsIcon, 
    UserIcon,
} from "../icons/icons";
import "./NavigationDesktop.scss";

const NavigationDesktop = React.memo(({
    className = "",
    ...props
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    
    console.log("=== NavigationDesktop ===");
    console.log("Текущий путь:", location.pathname);
    console.log("Пользователь:", user);
    
    // Определяем текущий groupId из пути
    const groupMatch = location.pathname.match(/\/group\/([^/]+)/);
    const groupId = groupMatch ? groupMatch[1] : null;
    
    // Показываем контейнер аккаунта если мы на странице аккаунта ИЛИ если пользователь авторизован
    const isAccountPage = location.pathname === '/account' || location.pathname === '/settings';
    const isGroupPage = location.pathname.includes('/group/');
    
    console.log("Тип страницы:", { isAccountPage, isGroupPage, groupId });
    
    // Контейнер аккаунта
    const accountContainer = true ? {
        id: 0,
        label: "Аккаунт",
        items: [
            { path: "/account", icon: <UserIcon />, label: "Мой аккаунт" },
            { path: "/settings", icon: <SettingsIcon />, label: "Настройки" },
        ]
    } : null;
    
    // Контейнер группы (публичный)
    const groupContainer = isGroupPage ? {
        id: 1,
        label: "Группа",
        items: [
            { path: `/account`, icon: <UserIcon />, label: "Аккаунт" },
            { path: `/group/${groupId}/`, icon: <HomeIcon />, label: "Главная" },
            { path: `/group/${groupId}/timetable`, icon: <UserIcon />, label: "Расписание" },
        ]
    } : null;
    
    // Контейнер модератора
    const moderatorContainer = (isGroupPage && true) ? { //user?.role === 'moderator'
        id: 2,
        label: "Администрирование",
        items: [
            { path: `/group/${groupId}/students`, icon: <UserIcon />, label: "Студенты" },
            { path: `/group/${groupId}/journal`, icon: <JournalIcon />, label: "Журнал" },
        ]
    } : null;
    
    // Собираем все контейнеры которые нужно показать
    const containers = [];
    if (isAccountPage && accountContainer) containers.push(accountContainer);
    if (groupContainer) containers.push(groupContainer);
    if (moderatorContainer) containers.push(moderatorContainer);
    
    console.log("Контейнеры для отображения:", containers);
    
    if (containers.length === 0) {
        return (
            <div style={{padding: '10px', background: '#ffcccc'}}>
                ❌ Навигация: нет контейнеров для отображения
                <br/>
                Путь: {location.pathname}
                <br/>
                Аккаунт: {user ? 'авторизован' : 'не авторизован'}
            </div>
        );
    }
    
    // Проверка активности
    const isActive = (path) => location.pathname === path;

    return (
        <Layout 
            orientation="vertical" 
            className={`navigationDesktop ${className}`}
            gap="20px"
            {...props}
        >
            {containers.map((container) => (
                <Layout 
                    key={container.id}
                    orientation="vertical" 
                    gap="10px"
                >
                    {/* Заголовок контейнера */}
                    {container.label && (
                        <Text dimmed={true} variant="body-large">
                            {container.label}
                        </Text>
                    )}
                    
                    {/* Элементы навигации */}
                    <Layout orientation="vertical" gap="5px">
                        {container.items.map((item) => (
                            <Button 
                                key={item.path}
                                variant="transparent"
                                icon={item.icon}
                                onClick={() => navigate(item.path)}
                                className={`navigationDesktop__item ${
                                    isActive(item.path) ? 'active' : ''
                                }`}
                                fullWidth
                            >
                                {item.label}
                            </Button>
                        ))}
                    </Layout>
                </Layout>
            ))}
        </Layout>
    );
});

export default NavigationDesktop;