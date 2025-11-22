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
                    <MenuItem onClick={() => console.log('Не был')}>Не был</MenuItem>
                    <MenuItem onClick={() => console.log('Все')}>Все</MenuItem>
                    <MenuItem onClick={() => console.log('Фото')}>Фото</MenuItem>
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
                    <MenuItem onClick={() => console.log('Лекция')}>Лекция</MenuItem>
                    <MenuItem onClick={() => console.log('Практика')}>Практика</MenuItem>
                    <MenuItem onClick={() => console.log('Тест')}>Тест</MenuItem>
                    <MenuItem onClick={() => console.log('Контрольная')}>Контрольная</MenuItem>
                    <MenuItem onClick={() => console.log('Самостоятельная')}>Самостоятельная</MenuItem>
                </>
            )}
        </MenuContainer>
    );
};