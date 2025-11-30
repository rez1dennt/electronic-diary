import { Modal } from "../../ui/ModalView/ModalView";
import MainPage from "./MainPage";
import WhoAreYou from "./WhoAreYou";
import YourCollege from "./yourCollege";
import YourGroup from "./yourGroup";
import SetGroupPassword from "./setGroupPassword";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { CrossIcon, CheckIcon, ArrowLeftIcon } from "../../ui/icons/icons";
import { ContentView } from "../../ui/ContentView/ContentView";
import React, { useMemo, useState } from 'react';

import "./styles.scss"

const ModalAutorizationIntoApp = ({ open, onClose }) => {
    // Храним все данные форм
    const [formData, setFormData] = useState({
        college: '',
        group: '',
        password: ''
    });

    const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Создаем компоненты с переданными данными
    const memoizedPages = useMemo(() => ({
        main: <MainPage />,
        whoAreYou: <WhoAreYou />,
        yourCollege: <YourCollege 
            college={formData.college}
            onCollegeChange={(value) => updateFormData('college', value)}
        />,
        yourGroup: <YourGroup 
            group={formData.group}
            onGroupChange={(value) => updateFormData('group', value)}
        />,
        setGroupPassword: <SetGroupPassword 
            password={formData.password}
            onPasswordChange={(value) => updateFormData('password', value)}
        />,
    }), [formData.college, formData.group, formData.password]);

    return (
        <Modal
            open={open}
            onClose={onClose}
            navigation={true}
            initialView="main"
            className="modalAutorization"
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
                        React.cloneElement(memoizedPages.main, { navigateTo }), 
                        false, 
                        false
                    ),
                    whoAreYou: renderWithNavigation(
                        React.cloneElement(memoizedPages.whoAreYou, { navigateTo, navigateBack })
                    ),
                    yourCollege: renderWithNavigation(
                        React.cloneElement(memoizedPages.yourCollege, { navigateTo, navigateBack })
                    ),
                    yourGroup: renderWithNavigation(
                        React.cloneElement(memoizedPages.yourGroup, { navigateTo, navigateBack })
                    ),
                    setGroupPassword: renderWithNavigation(
                        React.cloneElement(memoizedPages.setGroupPassword, { navigateTo, navigateBack })
                    ),
                };
                
                return views[currentView] || null;
            }}
        </Modal>
    );
}

export default ModalAutorizationIntoApp;