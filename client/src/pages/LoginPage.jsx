import { ContentView } from "../components/ui/ContentView/ContentView";
import { useEffect } from "react";
import { useModalActions } from "../context/modalContext";
import { useLocation } from "react-router-dom";

import AuthModal from "../components/Modals/Auth/Auth.General";
import AuthCreateModal from "../components/Modals/Auth/Auth.CreateAccount";
import AuthPasswordModal from "../components/Modals/Auth/Auth.Password";

import "./PagesStyles.scss";

const AuthPage = () => {
    const { openModal } = useModalActions();
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const mode = params.get("mode") || "login";

        const open = async () => {
            try {
                switch (mode) {
                    case "create":
                        await openModal(AuthCreateModal, { username: "", password: "" }, {
                            title: "Почти готово",
                            disableClose: true,
                            fullscreen: true,
                        });
                        break;

                    case "password":
                        await openModal(AuthPasswordModal, { password:"" }, {
                            title: "Пароль",
                            disableClose: true,
                            fullscreen: true,
                        });
                        break;

                    default:
                        await openModal(AuthModal, { status: "idle" }, {
                            title: "Вход",
                            disableClose: true,
                            fullscreen: true,
                        });
                }
            } catch (error) {
                console.error("Failed to open modal:", error);
            }
        };

        open();
    }, [openModal, location.search]);

    return <ContentView className="modal-fullscreen-solid" />;
};

export default AuthPage;
