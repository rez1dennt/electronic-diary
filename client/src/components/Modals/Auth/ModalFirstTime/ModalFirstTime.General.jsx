// ModalFirstTime.jsx
import { Modal } from "../../../ui/ModalView/ModalView.jsx";
import { Layout } from "../../../ui/layout/layout.jsx";
import { Button } from "../../../ui/button/button.jsx";
import { CrossIcon, CheckIcon, ArrowLeftIcon } from "../../../ui/icons/icons.jsx";
import { ContentView } from "../../../ui/ContentView/ContentView.jsx";
import React, { useMemo } from 'react';
import Main from "./ModalFirstTime.Main.jsx";

import "./styles.scss"
import ErrorPlatform from "./ModalFirstTime.ErrorPlatform.jsx";
import Username from "./ModalFirstTime.Username.jsx";
import Password from "./ModalFirstTime.Password.jsx";
import PasswordConfirm from "./ModalFirstTime.ConfirmPassword.jsx";

const ModalFirstTime = ({ 
    open, 
    onClose, 
    onRegistrationComplete,
    onNotFirstTime, // ← ЭТО ФУНКЦИЯ ВОЗВРАТА К LOGIN!
    platformData,
    platform,
    formData = {},
    onFormDataUpdate
}) => {
    
    const memoizedPages = useMemo(() => ({
        main: <Main onNotFirstTime={onNotFirstTime} />,
        username: <Username 
                name={formData.username}
                onNameChange={(value) => {
                    if (onFormDataUpdate) {
                        onFormDataUpdate('username', value);
                    }
                }}
                isNameTaken={(value) => {
                    if (value === "test") {return true;}
                    return false;
                }}
                />,
        password: <Password 
            password={formData.password || ''} 
            onPasswordChange={(value) => {
                if (onFormDataUpdate) {
                    onFormDataUpdate('password', value);
                }
            }} 
        />,
        confirmPassword: <PasswordConfirm 
            password={formData.password}
            onComplete={async () => {
                if (onRegistrationComplete && formData.username && formData.password) {
                    await onRegistrationComplete(formData.username, formData.password);
                }
            }}
            isLoading={false}
        />,
        errorPlatform: <ErrorPlatform onNotFirstTime={onNotFirstTime} />,
    }), [formData, onRegistrationComplete, onNotFirstTime, onFormDataUpdate]);
    
    return (
        <Modal
            open={open}
            onClose={onClose}
            navigation={true}
            initialView="main"
            className="modalFirstTime"
        >
            {({ navigateTo, navigateBack, currentView, canGoBack }) => {
                
                const renderWithNavigation = (content, showSave = false, showBack = true) => (
                    <ContentView orientation="vertical" gap="40px">
                        <Layout space_between={true}>
                            {/* НОВАЯ ЛОГИКА: На главном экране показываем стрелочку назад к Login */}
                            {currentView === 'main' && onNotFirstTime ? (
                                <Button
                                    onClick={onNotFirstTime} // ← Возврат к ModalLogin
                                    borderRadiusVariant="capsule"
                                    variant="border"
                                    isFloating={true}
                                    isNavigation={true}
                                    icon={<ArrowLeftIcon />}
                                >
                                    Назад
                                </Button>
                            ) : showBack && canGoBack ? (
                                // На других экранах - обычная навигация назад внутри модалки
                                <Button
                                    onClick={navigateBack}
                                    borderRadiusVariant="capsule"
                                    variant="border"
                                    isFloating={true}
                                    isNavigation={true}
                                    icon={<ArrowLeftIcon />}
                                >
                                    Назад
                                </Button>
                            ) : (
                                // Если нельзя идти назад и не главный экран - кнопка закрыть
                                <Button
                                    onClick={onClose}
                                    borderRadiusVariant="capsule"
                                    variant="border"
                                    isFloating={true}
                                    isNavigation={true}
                                    icon={<CrossIcon />}
                                >
                                    Отмена
                                </Button>
                            )}
                            {showSave && (
                                <Button
                                    borderRadiusVariant="capsule"
                                    variant="border"
                                    isFloating={true}
                                    disabled={false}
                                    icon={<CheckIcon />}
                                >
                                    Сохранить
                                </Button>
                            )}
                        </Layout>
                        
                        {content}
                    </ContentView>
                );
                
                const views = {
                    main: renderWithNavigation(
                        React.cloneElement(memoizedPages.main, { 
                            navigateTo,
                            onNotFirstTime: onNotFirstTime // передаем напрямую
                        }),
                        false,
                        false
                    ),
                    errorPlatform: renderWithNavigation(
                        React.cloneElement(memoizedPages.errorPlatform, { 
                            navigateTo,
                            onNotFirstTime: onNotFirstTime
                        }), 
                        false, 
                        true
                    ),
                    username: renderWithNavigation(
                        React.cloneElement(memoizedPages.username, { navigateTo }), 
                        false, 
                        true
                    ),
                    password: renderWithNavigation(
                        React.cloneElement(memoizedPages.password, { navigateTo }), 
                        false, 
                        true
                    ),
                    confirmPassword: renderWithNavigation(
                        React.cloneElement(memoizedPages.confirmPassword, { 
                            navigateTo,
                            onComplete: async () => {
                                if (onRegistrationComplete && formData.username && formData.password) {
                                    await onRegistrationComplete(formData.username, formData.password);
                                }
                            }
                        }), 
                        false, 
                        true
                    ),
                };
                
                return views[currentView] || null;
            }}
        </Modal>
    );
}

export default ModalFirstTime;