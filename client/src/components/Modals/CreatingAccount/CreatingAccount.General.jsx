import { Modal } from "../../ui/ModalView/ModalView.jsx";
import React, { useState, useMemo } from "react";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { ArrowLeftIcon } from "../../ui/icons/icons.jsx";
import { ContentView } from "../../ui/ContentView/ContentView.jsx";
import Start from "./CreatingAccount.Start.jsx";
import Username from "./CreatingAccount.Username.jsx";
import Password from "./CreatingAccount.Password.jsx";
import ConfirmPassword from "./CreatingAccount.ConfirmPassword.jsx";

const ModalCreatingAccount = ({ open }) => {
    const [registrationData, setRegistrationData] = useState({
        username: '',
        password: '',
        confirmPassword: '',
        email: '',
    });

    const updateRegistrationData = (field, value) => {
        setRegistrationData(prev => ({ ...prev, [field]: value }));
    };

    // ИСПРАВЛЕНИЕ: Выносим рендер-функции за пределы мемоизации, 
    // чтобы они всегда вызывались в одинаковом порядке
    const renderStart = (navigateTo) => (
        <Start navigateTo={navigateTo} />
    );

    const renderUsername = (navigateTo) => (
        <Username 
            navigateTo={navigateTo}
            name={registrationData.username} 
            onNameChange={value => updateRegistrationData("username", value)} 
        />
    );

    const renderPassword = (navigateTo) => (
        <Password 
            navigateTo={navigateTo}
            password={registrationData.password} 
            onPasswordChange={value => updateRegistrationData("password", value)} 
        />
    );

    const renderConfirmPassword = (navigateTo) => (
        <ConfirmPassword 
            navigateTo={navigateTo}
            username={registrationData.username} 
            password={registrationData.confirmPassword} 
            onPasswordChange={value => updateRegistrationData("confirmPassword", value)} 
            originalPassword={registrationData.password}
        />
    );

    return (
        <Modal
            open={open}
            navigation={true}
            initialView="main"
            className="modalRegistration"
        >
            {({ navigateTo, navigateBack, currentView, canGoBack }) => {
                const renderWithNavigation = (content, showBack = true) => (
                    <ContentView orientation="vertical" gap="40px">
                        <Layout space_between={true}>
                            {(showBack && canGoBack) ? (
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
                            ) : ""}
                        </Layout>
                        {content}
                    </ContentView>
                );

                // ОЧЕНЬ ВАЖНО: Всегда рендерим одинаковое количество компонентов
                switch(currentView) {
                    case "main":
                        return renderWithNavigation(renderStart(navigateTo), false);
                    case "username":
                        return renderWithNavigation(renderUsername(navigateTo), true);
                    case "password":
                        return renderWithNavigation(renderPassword(navigateTo), true);
                    case "confirmPassword":
                        return renderWithNavigation(renderConfirmPassword(navigateTo), true);
                    default:
                        return renderWithNavigation(renderStart(navigateTo), false);
                }
            }}
        </Modal>
    );
};

export default ModalCreatingAccount;