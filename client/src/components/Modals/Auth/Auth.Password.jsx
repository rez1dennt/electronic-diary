import { useState } from "react";
import { useAuth } from "../../../hook/useAuth";
import { Layout } from "../../ui/layout/layout.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import { SectionModalDefault_Input_Prefab } from "../../ui/Prefabs/prefab.section";
import { useModalActions } from "../../../context/modalContext.jsx";
import { useInputStore } from "../../../hook/useInputStore.Hooks.jsx";

const AuthPasswordModal = () => {
    const { unlockPassword } = useAuth();
    const { closeModal } = useModalActions();
    const { getValue } = useInputStore();

    const [error, setError] = useState(false);

    const handleUnlock = async () => {
        const password = getValue("unlockPassword")

        if (!password) {
            setError(true);
            return;
        }

        const success = await unlockPassword(password);

        if (!success) {
            setError(true);
            return;
        }

        closeModal();
    };

    return (
        <Layout orientation="vertical" className="no-content-view" gap="100px">
            <SectionModalDefault_Input_Prefab
                id="unlockPassword"
                // type="password"
                placeholder="пароль"
                description="Ваш пароль"
                tip={error ? "Неверный пароль" : ""}
                colorTip={error ? "var(--color-red)" : ""}
            >
                <ButtonStandartPrefab
                    title="Разблокировать"
                    onClick={handleUnlock}
                />
            </SectionModalDefault_Input_Prefab>
        </Layout>
    );
};

AuthPasswordModal.maxSteps = 1;
export default AuthPasswordModal;
