import React, { useState } from 'react';
import { MenuContainer, MenuItem } from "../../ui/MenuButton/menuButton";

export const HelperMenu = () => {
    const [isHelperOpen, setIsHelperOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            setIsHelperOpen(false);
            setIsClosing(false);
        }, 400);
    };

    const handleToggle = (open) => {
        if (open === false) {
            handleClose();
        } else {
            setIsHelperOpen(true);
        }
    };

    return (
        <MenuContainer className="mainContainer" isClosing={isClosing}>
            {/* Основная кнопка */}
            <MenuItem 
                isOpen={isHelperOpen}
                onToggle={handleToggle}
            >
                Помощник
            </MenuItem>

            {/* Дополнительные кнопки - ВНУТРИ того же контейнера */}
            {isHelperOpen && (
                <>
                    <MenuItem>Не был</MenuItem>
                    <MenuItem>Все</MenuItem>
                    <MenuItem>Фото</MenuItem>
                </>
            )}
        </MenuContainer>
    );
};

export const LessonMenu = () => {
    const [isLessonOpen, setIsLessonOpen] = useState(false);

    return (
        <MenuContainer className="mainContainer">
            {/* Основная кнопка */}
            <MenuItem 
                isOpen={isLessonOpen}
                onToggle={setIsLessonOpen}
            >
                Занятие
            </MenuItem>

            {/* Дополнительные кнопки - ВНУТРИ того же контейнера */}
            {isLessonOpen && (
                <>
                    <MenuItem>Лекция</MenuItem>
                    <MenuItem>Практика</MenuItem>
                    <MenuItem>Тест</MenuItem>
                    <MenuItem>Контрольная</MenuItem>
                    <MenuItem>Самостоятельная</MenuItem>
                </>
            )}
        </MenuContainer>
    );
};

export const FilterMenu = () => {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            setIsFilterOpen(false);
            setIsClosing(false);
        }, 400);
    };

    const handleToggle = (open) => {
        if (open === false) {
            handleClose();
        } else {
            setIsFilterOpen(true);
        }
    };

    return (
        <MenuContainer className="mainContainer" isClosing={isClosing} scroll={true}>
            {/* Основная кнопка */}
            <MenuItem 
                isOpen={isFilterOpen}
                onToggle={handleToggle}
            >
                Фильтры
            </MenuItem>

            {/* Дополнительные кнопки - ВНУТРИ того же контейнера */}
            {isFilterOpen && (
                <>
                    <MenuItem>Вся группа</MenuItem>
                    <MenuItem>Только 1 п/г</MenuItem>
                    <MenuItem>Только 2 п/г</MenuItem>
                </>
            )}
        </MenuContainer>
    );
};