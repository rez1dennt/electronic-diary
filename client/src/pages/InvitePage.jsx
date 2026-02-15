import { ContentView } from "../components/ui/ContentView/ContentView"
import { useEffect } from 'react';
import { useModalActions } from '../context/modalContext';
// import InviteProcess from "../components/Modals/Invite/Invite.ForStudent";

// const InvitePage = () => {
//     const { openModal } = useModalActions();

//     useEffect(() => {
//         // Автоматически открываем модальное окно при загрузке страницы
//         const openLoginModal = async () => {
//             try {
//                 await openModal(InviteProcess, {}, {
//                     title: 'Вход по ссылке',
//                     showBack: true,
//                     showNext: false,
//                 });
//             } catch (error) {
//                 console.error('Failed to open login modal:', error);
//             }
//         };

//         openLoginModal();
//     }, [openModal]);

//     return (
//         <ContentView>
//             {/* Можно добавить какой-то контент на фоне или индикатор загрузки */}
            
//         </ContentView>
//     );
// }

// export default InvitePage;