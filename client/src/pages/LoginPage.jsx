import { ContentView } from "../components/ui/ContentView/ContentView"
import { useEffect } from 'react';
import { useModalActions } from '../context/modalContext';
import ModalLogin from '../components/Modals/Auth/ModalLogin.General';

const LoginPage = () => {
    const { openModal } = useModalActions();

    useEffect(() => {
        // Автоматически открываем модальное окно при загрузке страницы
        const openLoginModal = async () => {
            try {
                await openModal(ModalLogin, {}, {
                    title: 'Вход в систему',
                    showBack: true,
                    showNext: false,
                });
            } catch (error) {
                console.error('Failed to open login modal:', error);
            }
        };

        openLoginModal();
    }, [openModal]);

    return (
        <ContentView>
            {/* Можно добавить какой-то контент на фоне или индикатор загрузки */}
        </ContentView>
    );
}

export default LoginPage;