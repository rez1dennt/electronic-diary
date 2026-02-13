import { ContentView } from "../components/ui/ContentView/ContentView"
import { useEffect } from 'react';
import { useModalActions } from '../context/modalContext';
import AuthModal from "../components/Modals/Auth/Auth.General";
import "./PagesStyles.scss"

const LoginPage = () => {
    const { openModal } = useModalActions();

    useEffect(() => {
        // Автоматически открываем модальное окно при загрузке страницы
        const openLoginModal = async () => {
            try {
                await openModal(AuthModal, {status: "idle", code: null, token: null, platform: null}, {
                    title: 'Вход',
                    showBack: true,
                    showNext: false,
                    disableClose:true,
                    fullscreen: true,
                });
            } catch (error) {
                console.error('Failed to open login modal:', error);
            }
        };

        openLoginModal();
    }, [openModal]);

    return (
        <ContentView className="modal-fullscreen-solid">
            {/* Можно добавить какой-то контент на фоне или индикатор загрузки */}
        </ContentView>
    );
}

export default LoginPage;
