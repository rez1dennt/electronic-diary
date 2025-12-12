import { Button } from "../button/button"
import { 
    HomeIcon, 
    JournalIcon, 
    SettingsIcon, 
    UserIcon
} from "../icons/icons"
import { Layout } from "../layout/layout"
import React from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import "./NavigationDesktop.scss"
import { Text } from "../text/text";

const NavigationDesktop = React.memo(({
    className = "",
    ...props
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    
    const mainMenu = [
        { path: "/", icon: <HomeIcon />, label: "Главная" },
        { path: "/settings", icon: <SettingsIcon />, label: "Настройки" },
    ];

    const groupMenu = [
        { path: "/AdminPanel", icon: <UserIcon />, label: "Группа" },
        { path: "/PersonalAccount", icon: <JournalIcon />, label: "Журнал" },
	      {path: "/AccountPage", icon: <UserIcon />, label: "Мой аккаунт"},
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <Layout 
            orientation="vertical" 
            className={`navigationDesktop ${className}`}
            {...props}
        >
            <Layout orientation="vertical" gap="5px">
                {mainMenu.map((item) => (
                    <Button 
                        key={item.path}
                        variant="transparent"
                        icon={item.icon}
                        onClick={() => navigate(item.path)}
                        className={`navigationDesktop__item ${isActive(item.path) ? 'active' : ''}`}
                    >
                        {item.label}
                    </Button>
                ))}
            </Layout>
            
            <Layout orientation="vertical" gap="10px">
                <Text dimmed={true} variant="body-large">Моя группа</Text>
                <Layout orientation="vertical" gap="5px">
                    {groupMenu.map((item) => (
                        <Button 
                            key={item.path}
                            variant="transparent"
                            icon={item.icon}
                            onClick={() => navigate(item.path)}
                            className={`navigationDesktop__item ${isActive(item.path) ? 'active' : ''}`}
                            fullWidth
                        >
                            {item.label}
                        </Button>
                    ))}
                </Layout>
            </Layout>
        </Layout>
    );
});

export default NavigationDesktop;