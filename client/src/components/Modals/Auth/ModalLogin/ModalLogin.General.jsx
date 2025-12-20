import { Modal } from "../../../ui/ModalView/ModalView.jsx";
import Platforms from "./ModalLogin.Platforms.jsx";
import Code from "./ModalLogin.Code.jsx";
import React, { useMemo, useState } from 'react';
import { Layout } from "../../../ui/layout/layout.jsx";
import { Button } from "../../../ui/button/button.jsx";
import { CrossIcon, ArrowLeftIcon } from "../../../ui/icons/icons.jsx";
import { ContentView } from "../../../ui/ContentView/ContentView.jsx";

const ModalLogin = ({ open, onClose, onPlatformAuth, initialView = 'platforms' }) => {
    const [currentView, setCurrentView] = useState(initialView);

    const memoizedPages = useMemo(() => ({
        platforms: <Platforms onPlatformAuth={onPlatformAuth} navigateTo={() => setCurrentView('code')} />,
        code: <Code />
    }), [onPlatformAuth]);

    return (
        <Modal
            open={open}
            onClose={onClose}
            navigation={true}
            initialView={currentView}
            className="modalLogin"
        >
            {({ navigateBack, canGoBack }) => {
                const renderWithNavigation = (content, showBack = true) => (
                    <ContentView orientation="vertical" gap="40px">
                        <Layout space_between={true}>
                            {showBack && canGoBack ? (
                                <Button
                                    onClick={() => setCurrentView('platforms')}
                                    borderRadiusVariant="capsule"
                                    variant="border"
                                    isFloating
                                    isNavigation
                                    icon={<ArrowLeftIcon />}
                                >
                                    Назад
                                </Button>
                            ) : (
                                <Button
                                    onClick={onClose}
                                    borderRadiusVariant="capsule"
                                    variant="border"
                                    isFloating
                                    isNavigation
                                    icon={<CrossIcon />}
                                >
                                    Отмена
                                </Button>
                            )}
                        </Layout>
                        {content}
                    </ContentView>
                );

                const views = {
                    platforms: renderWithNavigation(memoizedPages.platforms, false),
                    code: renderWithNavigation(memoizedPages.code, true),
                };

                return views[currentView] || null;
            }}
        </Modal>
    );
};

export default ModalLogin;
