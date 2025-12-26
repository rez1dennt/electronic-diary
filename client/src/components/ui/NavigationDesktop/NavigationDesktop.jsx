import React, { useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "../button/button";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import { useAuth } from "../../../hook/useAuth.jsx";
import {
  HomeIcon,
  JournalIcon,
  SettingsIcon, TrashIcon,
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
  
  // Определяем текущий groupId из пути
  const groupMatch = location.pathname.match(/\/group\/([^/]+)/);
  const groupId = groupMatch ? groupMatch[1] : null;
  
  const isAccountPage = location.pathname === '/account' || location.pathname === '/settings';
  const isGroupPage = location.pathname.includes('/group/');
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем контейнеры
  const containers = useMemo(() => {
    const result = [];
    
    // Контейнер аккаунта
    const accountContainer = {
      id: 0,
      label: "Аккаунт",
      items: [
        { path: "/account", icon: <UserIcon />, label: "Мой аккаунт" },
        { path: "/settings", icon: <SettingsIcon />, label: "Настройки" },
      ]
    };
    
    // Контейнер группы (публичный)
    const groupContainer = isGroupPage ? {
      id: 1,
      label: "Группа",
      items: [
        { path: `/account`, icon: <UserIcon />, label: "Аккаунт" },
        { path: `/group/${groupId}/`, icon: <HomeIcon />, label: "Главная" },
        { path: `/group/${groupId}/timetable`, icon: <UserIcon />, label: "Расписание" },
        { path: `/group/${groupId}/MyGroup`, icon: <TrashIcon />, label: "Группа" },
      ]
    } : null;
    
    // Контейнер модератора
    const moderatorContainer = (isGroupPage && true) ? {
      id: 2,
      label: "Администрирование",
      items: [
        { path: `/group/${groupId}/students`, icon: <UserIcon />, label: "Студенты" },
        { path: `/group/${groupId}/journal`, icon: <JournalIcon />, label: "Журнал" },
      ]
    } : null;
    
    if (isAccountPage && accountContainer) result.push(accountContainer);
    if (groupContainer) result.push(groupContainer);
    if (moderatorContainer) result.push(moderatorContainer);
    
    return result;
  }, [isAccountPage, isGroupPage, groupId]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем проверку активности
  const isActive = useCallback((path) => location.pathname === path, [location.pathname]);
  
  if (containers.length === 0) {
    return (
      <div style={{ padding: '10px', background: '#ffcccc' }}>
        ❌ Навигация: нет контейнеров для отображения
        <br />
        Путь: {location.pathname}
        <br />
        Аккаунт: {user ? 'авторизован' : 'не авторизован'}
      </div>
    );
  }
  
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
          {container.label && (
            <Text dimmed={true} variant="body-large">
              {container.label}
            </Text>
          )}
          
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

NavigationDesktop.displayName = 'NavigationDesktop';

export default NavigationDesktop;