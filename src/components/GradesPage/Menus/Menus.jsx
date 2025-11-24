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