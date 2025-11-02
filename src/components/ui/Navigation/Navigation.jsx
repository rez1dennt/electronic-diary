import "./Navigation.scss";
import UIComponent from "../UIComponent/UIComponent";
import { Button } from "../button/button";
import { HomeIcon, LockIcon, SearchIcon, SettingsIcon } from "../icons/icons";
import { Layout } from "../layout/layout";

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// Хук для сохранения последних активных индексов
const useLastActiveIndices = () => {
    const [lastIndices, setLastIndices] = useState({ 0: 0, 1: 0 });
    
    const updateLastIndex = useCallback((containerIndex, itemIndex) => {
        setLastIndices(prev => ({
            ...prev,
            [containerIndex]: itemIndex
        }));
    }, []);
    
    return [lastIndices, updateLastIndex];
};

export const NavigationContainer = ({
    children,
    activeIndex: externalActiveIndex,
    onActiveIndexChange,
    isActive = false,
    lastActiveIndex: externalLastActiveIndex,
    className = "",
    ...props
}) => {
    const [internalActiveIndex, setInternalActiveIndex] = useState(0);
    const [internalLastActiveIndex, setInternalLastActiveIndex] = useState(0);
    const [backgroundStyle, setBackgroundStyle] = useState({});
    const containerRef = useRef(null);
    const itemRefs = useRef([]);
    
    const activeIndex = externalActiveIndex !== undefined ? externalActiveIndex : internalActiveIndex;
    const lastActiveIndex = externalLastActiveIndex !== undefined ? externalLastActiveIndex : internalLastActiveIndex;

    const handleIndexChange = (newIndex) => {
        if (onActiveIndexChange) {
            onActiveIndexChange(newIndex);
        } else {
            setInternalActiveIndex(newIndex);
        }
        setInternalLastActiveIndex(newIndex);
    };

    // Обновляем позицию фона
    useEffect(() => {
        if (itemRefs.current[activeIndex] && containerRef.current) {
            const activeItem = itemRefs.current[activeIndex];
            const container = containerRef.current;
            
            const itemRect = activeItem.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            
            const left = itemRect.left - containerRect.left;
            const top = itemRect.top - containerRect.top;
            
            setBackgroundStyle({
                width: `${itemRect.width}px`,
                height: `${itemRect.height}px`,
                transform: `translateX(${left}px) translateY(${top}px)`,
                transition: 'all 0.3s ease'
            });
        }
    }, [activeIndex]);

    const enhancedChildren = React.Children.map(children, (child, index) => {
        if (!React.isValidElement(child)) {
            return child;
        }

        const existingClassName = child.props.className || '';
        const activeClass = index === activeIndex ? 'active' : '';
        const lastActiveClass = !isActive && index === lastActiveIndex ? 'last-active' : '';
        
        return React.cloneElement(child, {
            className: `${existingClassName} ${activeClass} ${lastActiveClass}`.trim(),
            onClick: (e) => {
                child.props.onClick?.(e);
                handleIndexChange(index);
            },
            isActive: index === activeIndex,
            isLastActive: !isActive && index === lastActiveIndex,
            index: index,
            ref: (el) => {
                itemRefs.current[index] = el;
            }
        });
    });

    return (
        <UIComponent
            ref={containerRef}
            className={`navigationContainer ${isActive ? 'active' : ''} ${className}`}
            {...props}
        >
            <UIComponent 
                className="navigationContainer__background"
                style={backgroundStyle}
            />
            {enhancedChildren}
        </UIComponent>
    );
};

export const NavigationItem = ({
    title,
    icon,
    isActive = false,
    isLastActive = false,
    index,
    onClick,
    className = "",
    ...props
}) => {
    const handleClick = (e) => {
        onClick?.(e);
    };

    return (
        <Button
            variant="transparent"
            icon={icon}
            className={`navigationItem ${className}`}
            direction={{base: "column", md: "row"}}
            gap={{base: "0px", md: "15px"}}
            onClick={handleClick}
            data-index={index}
            {...props}>
            {title}
        </Button>
    )
}

export const NavigationPanel = ({
    children,
    defaultActiveContainer = 0,
    onActiveContainerChange,
    className = "",
    ...props
}) => {
    const [activeContainerIndex, setActiveContainerIndex] = useState(defaultActiveContainer);

    let containerIndex = 0;
    const enhancedChildren = React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) {
            return child;
        }

        if (child.type === NavigationContainer || child.type?.name === 'NavigationContainer') {
            const currentIndex = containerIndex;
            const isContainerActive = currentIndex === activeContainerIndex;
            
            const enhancedChild = React.cloneElement(child, {
                isActive: isContainerActive,
                onClick: () => {
                    setActiveContainerIndex(currentIndex);
                    onActiveContainerChange?.(currentIndex);
                }
            });
            
            containerIndex++;
            return enhancedChild;
        }

        return child;
    });

    return (
        <Layout gap="10px" className={className} {...props}>
            {enhancedChildren}
        </Layout>
    );
};

export const Navigation = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [lastActiveIndices, updateLastIndex] = useLastActiveIndices();

    // Определяем активные индексы для каждого контейнера
    const container1ActiveIndex = useMemo(() => {
        const paths = ['/', '/listOfSubjects'];
        const index = paths.findIndex(path => location.pathname === path);
        return index >= 0 ? index : 0;
    }, [location.pathname]);

    const container2ActiveIndex = useMemo(() => {
        const paths = ['/AdminPanel', '/PersonalAccount'];
        const index = paths.findIndex(path => location.pathname === path);
        return index >= 0 ? index : 0;
    }, [location.pathname]);

    // Обновляем lastActiveIndices отдельным эффектом
    useEffect(() => {
        const paths1 = ['/', '/listOfSubjects'];
        const index1 = paths1.findIndex(path => location.pathname === path);
        if (index1 >= 0) {
            updateLastIndex(0, index1);
        }

        const paths2 = ['/AdminPanel', '/PersonalAccount'];
        const index2 = paths2.findIndex(path => location.pathname === path);
        if (index2 >= 0) {
            updateLastIndex(1, index2);
        }
    }, [location.pathname, updateLastIndex]);

    // Обработчики для навигации
    const handleContainer1IndexChange = (index) => {
        const paths = ['/', '/listOfSubjects'];
        if (paths[index] && paths[index] !== location.pathname) {
            updateLastIndex(0, index);
            navigate(paths[index]);
        }
    };

    const handleContainer2IndexChange = (index) => {
        const paths = ['/AdminPanel', '/PersonalAccount'];
        if (paths[index] && paths[index] !== location.pathname) {
            updateLastIndex(1, index);
            navigate(paths[index]);
        }
    };

    console.log('Navigation render:', {
        location: location.pathname,
        container1ActiveIndex,
        container2ActiveIndex,
        lastActiveIndices
    });

    return (
        <Layout space_between={false} gap="100px" className="navigation">
            <NavigationPanel>
                <NavigationContainer 
                    activeIndex={container1ActiveIndex}
                    onActiveIndexChange={handleContainer1IndexChange}
                    lastActiveIndex={lastActiveIndices[0]}
                >
                    <NavigationItem title="Главная" icon={<HomeIcon />} />
                    <NavigationItem title="Предметы" icon={<SettingsIcon />} />
                </NavigationContainer>

                <NavigationContainer 
                    activeIndex={container2ActiveIndex}
                    onActiveIndexChange={handleContainer2IndexChange}
                    lastActiveIndex={lastActiveIndices[1]}
                >
                    <NavigationItem title="Админка" icon={<LockIcon />} />
                    <NavigationItem title="Аккаунт" icon={<SettingsIcon />} />
                </NavigationContainer>
            </NavigationPanel>

            <NavigationContainer isActive={false}>
                <NavigationItem title="Поиск" icon={<SearchIcon />} />
            </NavigationContainer>
        </Layout>
    );
};