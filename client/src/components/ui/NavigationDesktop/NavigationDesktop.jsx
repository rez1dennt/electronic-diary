import React, {useMemo, useCallback, useEffect} from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "../button/button";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import { useAuth } from "../../../hook/useAuth.jsx";
import {
  HomeIcon,
  JournalIcon,
  SettingsIcon, TrashIcon,
  UserIcon, MetkaLogoInverted,
  ChevronDownIcon,
} from "../icons/icons";
import "./NavigationDesktop.scss";
import { Divider } from "../../ui/Divider/Divider.jsx"
import { ForwardLink } from '../Prefabs/prefab.elements.jsx';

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
        // { path: `/account`, icon: <UserIcon />, label: "Аккаунт" },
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
  
  useEffect(() => {
    // Если нет контейнеров - делаем редирект
    if (containers.length === 0) {
      navigate('/account');
    }
  }, [containers.length, navigate]);
  
  return (
    <Layout
      orientation="vertical"
      className={`navigationDesktop ${className}`}
      space_between={true}
      {...props}
    >
      <Layout orientation="vertical" gap="40px">

        <Layout className="navigationDesktop__account" onClick={() => navigate("/account")}> {/** только если в группе */}
          <MetkaLogoInverted size="xlarge"/>
          <Layout orientation="vertical">
            <Text weight="semibold" size="header-card">@метка</Text>
            <Text weight="medium" size="default" dimmed={true}>Аккаунт</Text>
          </Layout>
        </Layout>
        
        <ForwardLink
          name="Сервисы"
          onClick={() =>  navigate(`/group/${groupId}/services`)}
          
        />

        <Divider/>

        {containers.map((container) => (
          <Layout
            key={container.id}
            orientation="vertical"
            gap="10px"
          >
            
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
    </Layout>
  );
});

NavigationDesktop.displayName = 'NavigationDesktop';

export default NavigationDesktop;