import { ContentView } from "../components/ui/ContentView/ContentView";
import { useEffect } from "react";
import { useModalActions } from "../context/modalContext";
import { useLocation, useNavigate } from "react-router-dom";

import InviteCheck from "../components/Modals/Invite/Invite.Check";

const InvitePage = () => {
    const { openModal } = useModalActions();
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const token = params.get("token");
        const salt = params.get("salt");

        // Если токена или соли нет — переходим на /account
        if (!token || !salt) {
            navigate("/account");
            return;
        }

        // Открываем InviteCheck и передаем token и salt в modalData
        const openInviteModal = async () => {
            try {
                await openModal(
                    InviteCheck,
                    {
                        token: token,
                        salt: salt,
                    },
                    {
                        title: "Вход по ссылке",
                        showBack: true,
                        showNext: false,
                    }
                );
            } catch (error) {
                console.error("Failed to open invite modal:", error);
            }
        };

        openInviteModal();
    }, [openModal, location.search, navigate]);

    return (
        <ContentView>
            {/* Можно добавить фон или индикатор загрузки */}
        </ContentView>
    );
};

export default InvitePage;