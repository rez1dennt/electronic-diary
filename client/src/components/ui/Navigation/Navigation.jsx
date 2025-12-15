import "./Navigation.scss";
import UIComponent from "../UIComponent/UIComponent";
import { Button } from "../button/button";
import { HomeIcon, LockIcon, SearchIcon, SettingsIcon } from "../icons/icons";
import { Layout } from "../layout/layout";
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useFabButton } from "../../../hook/useFabButton.jsx";
import { useMedia } from "../../../hook/useMedia.jsx";
import { useAuth } from "../../../hook/useAuth.jsx";

// Оптимизированный хук для управления состоянием
const useNavigationState = () => {
    const [lastIndices, setLastIndices] = useState({ 0: 0, 1: 0 });

    const updateLastIndex = useCallback((containerIndex, itemIndex) => {
        setLastIndices(prev => ({
            ...prev,
            [containerIndex]: itemIndex
        }));
    }, []);

    return useMemo(() => [lastIndices, updateLastIndex], [lastIndices, updateLastIndex]);
};

// В NavigationContainer добавим вычисление реальной ширины
export const NavigationContainer = React.memo(({
    children,
    activeIndex: externalActiveIndex,
    onActiveIndexChange,
    isActive = false,
    lastActiveIndex: externalLastActiveIndex,
    className = "",
    ...props
}) => {
    const [internalActiveIndex, setInternalActiveIndex] = useState(0);
    const containerRef = useRef(null);

    const activeIndex = externalActiveIndex ?? internalActiveIndex;
    const lastActiveIndex = externalLastActiveIndex ?? internalActiveIndex;

    const handleIndexChange = useCallback((newIndex) => {
        if (onActiveIndexChange) {
            onActiveIndexChange(newIndex);
        } else {
            setInternalActiveIndex(newIndex);
        }
    }, [onActiveIndexChange]);

    // Вычисляем ширину фона на основе количества детей
    const childrenCount = React.Children.count(children);
    const backgroundWidth = childrenCount > 0 ? 100 / childrenCount : 50;

    const enhancedChildren = useMemo(() => {
        return React.Children.map(children, (child, index) => {
            if (!React.isValidElement(child)) return child;

            const isItemActive = index === activeIndex;
            const isItemLastActive = index === lastActiveIndex;

            return React.cloneElement(child, {
                className: `${child.props.className || ''} ${isItemActive ? 'active' : ''} ${isItemLastActive ? 'last-active' : ''}`.trim(),
                onClick: (e) => {
                    child.props.onClick?.(e);
                    if (!isItemActive) {
                        handleIndexChange(index);
                    }
                },
                isActive: isItemActive,
                isLastActive: isItemLastActive,
            });
        });
    }, [children, activeIndex, lastActiveIndex, handleIndexChange]);

    return (
        <UIComponent
            ref={containerRef}
            className={`navigationContainer ${isActive ? 'active' : ''} ${className}`}
            style={{
                '--bg-width': `${backgroundWidth}%`,
                '--bg-translate': `${activeIndex * 100}%`
            }}
            {...props}
        >
            <UIComponent className="navigationContainer__background" />
            {enhancedChildren}
        </UIComponent>
    );
});

// Оптимизированный NavigationItem
export const NavigationItem = React.memo(({
    title,
    icon,
    isActive = false,
    isLastActive = false,
    onClick,
    className = "",
    ...props
}) => {
    const handleClick = useCallback((e) => {
        onClick?.(e);
    }, [onClick]);

    return (
        <Button
            variant="transparent"
            icon={icon}
            className={`navigationItem ${className}`}
            direction={{ base: "column", md: "row" }}
            gap={{ base: "4px", md: "12px" }}
            onClick={handleClick}
            {...props}
        >
            {title}
        </Button>
    )
});

// Оптимизированный NavigationPanel
export const NavigationPanel = React.memo(({
    children,
    defaultActiveContainer = 0,
    onActiveContainerChange,
    className = "",
    ...props
}) => {
    const [activeContainerIndex, setActiveContainerIndex] = useState(defaultActiveContainer);

    const enhancedChildren = useMemo(() => {
        let containerIndex = 0;
        return React.Children.map(children, (child) => {
            if (!React.isValidElement(child)) return child;

            if (child.type === NavigationContainer) {
                const currentIndex = containerIndex;
                const isContainerActive = currentIndex === activeContainerIndex;

                const enhancedChild = React.cloneElement(child, {
                    isActive: isContainerActive,
                    onClick: () => {
                        if (currentIndex !== activeContainerIndex) {
                            setActiveContainerIndex(currentIndex);
                            onActiveContainerChange?.(currentIndex);
                        }
                    }
                });

                containerIndex++;
                return enhancedChild;
            }

            return child;
        });
    }, [children, activeContainerIndex, onActiveContainerChange]);

    return (
        <Layout gap="10px" className={className} {...props}>
            {enhancedChildren}
        </Layout>
    );
});

// Navigation.jsx - только измененный компонент Navigation (не весь файл!)
export const Navigation = React.memo(() => {
    const location = useLocation();
    const navigate = useNavigate();
    const isMobile = useMedia("(max-width: 768px)");
    const [lastActiveIndices, updateLastIndex] = useNavigationState();
    const { fabButton } = useFabButton();
    const { user } = useAuth(); // Добавляем useAuth

    // === ТЕСТОВАЯ ВЕРСИЯ - ВСЕГДА ВСЕ ОТКРЫТО ===

    // Извлекаем groupId из пути для групповых страниц
    const groupMatch = location.pathname.match(/\/group\/([^/]+)/);
    const groupId = groupMatch ? groupMatch[1] : 'test-group'; // для теста
    
    // Определяем тип страницы
    const isAccountPage = location.pathname === '/account' || location.pathname === '/settings';
    const isGroupPage = location.pathname.includes('/group/');
    
    console.log("=== Navigation Mobile ===");
    console.log("Путь:", location.pathname);
    console.log("Тип:", { isAccountPage, isGroupPage, groupId });
    console.log("Пользователь:", user);

    // === КОНТЕЙНЕРЫ ДЛЯ ТЕСТА ===
    
    // Контейнер аккаунта (всегда показываем если авторизован)
    const accountContainer = true ? {
        id: 0,
        label: "Аккаунт",
        items: [
            { path: "/account", icon: <SettingsIcon />, label: "Мой аккаунт" },
            { path: "/settings", icon: <SettingsIcon />, label: "Настройки" },
        ]
    } : null;
    
    // Контейнер группы (публичный) - показываем если на групповой странице
    const groupContainer = isGroupPage ? {
        id: 1,
        label: "Группа",
        items: [
            { path: `/group/${groupId}/`, icon: <HomeIcon />, label: "Главная" },
            { path: `/group/${groupId}/timetable`, icon: <HomeIcon />, label: "Расписание" },
        ]
    } : null;
    
    // Контейнер модератора (всегда показываем для теста)
    const moderatorContainer = isGroupPage ? {
        id: 2,
        label: "Администрирование",
        items: [
            { path: `/group/${groupId}/students`, icon: <LockIcon />, label: "Студенты" },
            { path: `/group/${groupId}/journal`, icon: <LockIcon />, label: "Журнал" },
            { path: `/group/${groupId}/grades`, icon: <LockIcon />, label: "Оценки" },
        ]
    } : null;
    
    // Собираем контейнеры для отображения
    const containers = [];
    
    // На странице аккаунта - только аккаунт
    if (isAccountPage && accountContainer) {
        containers.push(accountContainer);
    }
    // На групповой странице - группа и модератор
    else if (isGroupPage) {
        if (groupContainer) containers.push(groupContainer);
        if (moderatorContainer) containers.push(moderatorContainer);
    }
    // На других страницах ничего не показываем
    else {
        console.log("На других страницах навигация не показывается");
    }

    // === РЕНДЕРИНГ ===

    // Проверка активности элемента
    const isActive = (path) => location.pathname === path;

    // === КОНЕЦ ТЕСТОВОЙ ВЕРСИИ ===

    // === ИЗВЛЕЧЕНИЕ FAB ===
    const fabIcon = useMemo(() => {
        if (!fabButton) return null;

        try {
            if (React.isValidElement(fabButton)) {
                if (fabButton.props?.icon) {
                    return fabButton.props.icon;
                }

                if (fabButton.props?.children) {
                    const childrenArray = React.Children.toArray(fabButton.props.children);
                    const iconChild = childrenArray.find(child =>
                        React.isValidElement(child) &&
                        (child.type?.displayName === 'Icon' ||
                            child.type?.name?.includes('Icon'))
                    );
                    if (iconChild) return iconChild;
                }
            }
        } catch (e) {
            console.warn('Не удалось извлечь иконку из fabButton:', e);
        }

        return null;
    }, [fabButton]);

    const fabTitle = useMemo(() => {
        if (!fabButton) return null;

        try {
            if (React.isValidElement(fabButton)) {
                if (fabButton.props?.title) return fabButton.props.title;
                if (fabButton.props?.['aria-label']) return fabButton.props['aria-label'];

                if (fabButton.props?.children) {
                    const childrenArray = React.Children.toArray(fabButton.props.children);
                    const textChildren = childrenArray.filter(child =>
                        typeof child === 'string' || typeof child === 'number'
                    );
                    if (textChildren.length > 0) {
                        return textChildren.join('');
                    }
                }
            }
        } catch (e) {
            console.warn('Не удалось извлечь текст из fabButton:', e);
        }

        return null;
    }, [fabButton]);

    const fabOnClick = useMemo(() => {
        if (!fabButton || !React.isValidElement(fabButton)) return null;
        return fabButton.props?.onClick || null;
    }, [fabButton]);

    if (containers.length === 0) {
        return (
            <div style={{
                padding: '10px',
                background: '#ffcccc',
                fontSize: '12px',
                textAlign: 'center'
            }}>
                ⚠️ Mobile Nav: нет контейнеров<br/>
                Путь: {location.pathname}<br/>
                {user ? 'Авторизован' : 'Не авторизован'}
            </div>
        );
    }

    return (
        <Layout space_between={false} className="navigation">
            <NavigationPanel>
                {/* Рендерим контейнеры для текущей страницы */}
                {containers.map((container) => (
                    <NavigationContainer
                        key={container.id}
                        activeIndex={container.items.findIndex(item => isActive(item.path))}
                        onActiveIndexChange={(index) => {
                            const item = container.items[index];
                            if (item && item.path !== location.pathname) {
                                navigate(item.path);
                            }
                        }}
                        lastActiveIndex={0}
                    >
                        {container.items.map((item, index) => (
                            <NavigationItem
                                key={item.path}
                                title={item.label}
                                icon={item.icon}
                                onClick={() => navigate(item.path)}
                            />
                        ))}
                    </NavigationContainer>
                ))}
            </NavigationPanel>

            {/* Динамически меняем содержимое */}
            {isMobile && fabButton && fabIcon ? (
                <NavigationContainer
                    isActive={false}
                    className="header__fab"
                    activeIndex={0}
                    lastActiveIndex={0}
                >
                    <NavigationItem
                        aria-label={fabTitle || "Действие"}
                        title={fabTitle || ""}
                        icon={fabIcon}
                        onClick={fabOnClick}
                    />
                </NavigationContainer>
            ) : null}
        </Layout>
    );
});