import "./Navigation.scss";
import UIComponent from "../UIComponent/UIComponent";
import { Button } from "../button/button";
import { HomeIcon, LockIcon, SearchIcon, SettingsIcon } from "../icons/icons";
import { Layout } from "../layout/layout";
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useFabButton } from "../fabContextProvider/fabContextProvider.jsx";
import { useMediaQuery } from "../mediaHook/mediaHook.jsx";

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

// Главный компонент Navigation
export const Navigation = React.memo(() => {
    const location = useLocation();
    const navigate = useNavigate();
    const isMobile = useMediaQuery("(max-width: 768px)");
    const [lastActiveIndices, updateLastIndex] = useNavigationState();
    const { fabButton } = useFabButton(); // Получаем fabButton из контекста

    // Извлекаем иконку и текст из fabButton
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

    // Оптимизированные вычисления активных индексов - ЭТОГО НЕ ХВАТАЛО!
    const [container1ActiveIndex, container2ActiveIndex] = useMemo(() => {
        const paths1 = ['/', '/settings'];
        const paths2 = ['/AdminPanel', '/PersonalAccount'];

        return [
            paths1.findIndex(path => location.pathname === path) || 0,
            paths2.findIndex(path => location.pathname === path) || 0
        ];
    }, [location.pathname]);

    // Оптимизированный эффект для обновления последних активных индексов
    useEffect(() => {
        const paths1 = ['/', '/settings'];
        const paths2 = ['/AdminPanel', '/PersonalAccount'];

        const index1 = paths1.findIndex(path => location.pathname === path);
        const index2 = paths2.findIndex(path => location.pathname === path);

        if (index1 >= 0) updateLastIndex(0, index1);
        if (index2 >= 0) updateLastIndex(1, index2);
    }, [location.pathname, updateLastIndex]);

    // Оптимизированные обработчики навигации
    const handleContainer1IndexChange = useCallback((index) => {
        const paths = ['/', '/settings'];
        if (paths[index] && paths[index] !== location.pathname) {
            navigate(paths[index]);
        }
    }, [location.pathname, navigate]);

    const handleContainer2IndexChange = useCallback((index) => {
        const paths = ['/AdminPanel', '/PersonalAccount'];
        if (paths[index] && paths[index] !== location.pathname) {
            navigate(paths[index]);
        }
    }, [location.pathname, navigate]);

    return (
        <Layout space_between={false} className="navigation">
            <NavigationPanel>
                <NavigationContainer
                    activeIndex={container1ActiveIndex}
                    onActiveIndexChange={handleContainer1IndexChange}
                    lastActiveIndex={lastActiveIndices[0]}
                >
                    <NavigationItem title="Главная" icon={<HomeIcon />} />
                    <NavigationItem title="Настройки" icon={<SettingsIcon />} />
                </NavigationContainer>

                <NavigationContainer
                    activeIndex={container2ActiveIndex}
                    onActiveIndexChange={handleContainer2IndexChange}
                    lastActiveIndex={lastActiveIndices[1]}
                >
                    <NavigationItem title="Админка" icon={<LockIcon />} />
                    <NavigationItem aria-label="Аккаунт" title="Аккаунт" icon={<SettingsIcon />} />
                </NavigationContainer>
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