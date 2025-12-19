import { Modal } from "../../ui/ModalView/ModalView";
import MainPage from "./MainPage";
import WhoAreYou from "./WhoAreYou";
import YourCollege from "./yourCollege";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { CrossIcon, CheckIcon, ArrowLeftIcon } from "../../ui/icons/icons";
import { ContentView } from "../../ui/ContentView/ContentView";

import "./styles.scss"

const ModalAutorizationWithLink = ({ open, onClose }) => {
    return (
        <Modal
            open={open}
            onClose={onClose}
            navigation={true}
            initialView="main"
            className="modalAutorization"
        >
            {({ navigateTo, navigateBack, currentView, canGoBack }) => {

                // Функция для рендера с навигацией
                const renderWithNavigation = (content, showSave = false, showBack = true) => (
                    <ContentView orientation="vertical" gap="40px">
                        <Layout space_between={true}>
                            {showBack && canGoBack ? (
                                // Кнопка "Назад" для остальных страниц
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
                                // Крестик для главной страницы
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
                    main: renderWithNavigation(<MainPage navigateTo={navigateTo} />, false, false), // крестик вместо назад
                    whoAreYou: renderWithNavigation(<WhoAreYou navigateTo={navigateTo} />),
                    yourCollege: renderWithNavigation(<YourCollege navigateTo={navigateTo} />),
                    
                };
                
                return views[currentView] || null;
            }}
        </Modal>
    );
}

export default ModalAutorizationWithLink;