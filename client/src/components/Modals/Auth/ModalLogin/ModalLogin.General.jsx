import { Modal } from "../../../ui/ModalView/ModalView.jsx"
import Platforms from "./ModalLogin.Platforms.jsx";
import React, { useMemo } from 'react';
import { Layout } from "../../../ui/layout/layout.jsx";
import { Button } from "../../../ui/button/button.jsx";
import { CrossIcon, CheckIcon, ArrowLeftIcon } from "../../../ui/icons/icons.jsx";
import { ContentView } from "../../../ui/ContentView/ContentView.jsx";

const ModalLogin = ({ 
    open, 
    onClose, 
    onPlatformAuth, // ← от AuthFlowManager
    // Данные для входа по паролю (если нужны из менеджера)
    formData = {},
    onFormDataUpdate // ← функция обновления данных в менеджере
}) => {
    
    // Убрали локальное состояние, используем данные из пропсов
    
    const memoizedPages = useMemo(() => ({
        main: (
            <Platforms
                onPlatformAuth={onPlatformAuth}
                // Если нужен вход по паролю через менеджер
                formData={formData}
                onFormDataUpdate={onFormDataUpdate}
            />
        ),
    }), [onPlatformAuth, formData, onFormDataUpdate]);

    return (
        <Modal
            open={open}
            onClose={onClose}
            navigation={true}
            initialView="main"
            className="modalLogin"
        >
            {({ navigateTo, navigateBack, currentView, canGoBack }) => {

                const renderWithNavigation = (content, showSave = false, showBack = true) => (
                    <ContentView orientation="vertical" gap="40px">
                        <Layout space_between={true}>
                            {showBack && canGoBack ? (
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
                            // Все пропсы уже переданы в memoizedPages
                        }),
                        false,
                        false
                    ),
                };

                return views[currentView] || null;
            }}
        </Modal>
    )
}

export default ModalLogin;