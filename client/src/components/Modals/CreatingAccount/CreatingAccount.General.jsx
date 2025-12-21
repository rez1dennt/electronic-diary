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

    const memoizedPages = useMemo(() => ({
        main: <Start />,
        username: (
            <Username 
                name={registrationData.username} 
                onNameChange={value => updateRegistrationData("username", value)} 
            />
        ),
        password: (
            <Password 
                password={registrationData.password} 
                onPasswordChange={value => updateRegistrationData("password", value)} 
            />
        ),
        confirmPassword: (
            <ConfirmPassword 
                password={registrationData.confirmPassword} 
                onPasswordChange={value => updateRegistrationData("confirmPassword", value)} 
                originalPassword={registrationData.password}
            />
        ),
    }), [
        registrationData.username, 
        registrationData.password, 
        registrationData.confirmPassword
    ]);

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

                const views = useMemo(() => ({
                    main: renderWithNavigation(
                        React.cloneElement(memoizedPages.main, { navigateTo })
                    ),
                    username: renderWithNavigation(
                        React.cloneElement(memoizedPages.username, { navigateTo }), 
                        true
                    ),
                    password: renderWithNavigation(
                        React.cloneElement(memoizedPages.password, { navigateTo }), 
                        true
                    ),
                    confirmPassword: renderWithNavigation(
                        React.cloneElement(memoizedPages.confirmPassword, { navigateTo }), 
                        true
                    )
                }), [memoizedPages, navigateTo]);

                return views[currentView] || null;
            }}
        </Modal>
    );
};

export default ModalCreatingAccount;