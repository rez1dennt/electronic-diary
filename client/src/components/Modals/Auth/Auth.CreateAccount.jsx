import { useModalActions } from "../../../context/modalContext";
import { useModalData } from "../../../hook/useModalData";
import { Layout } from "../../ui/layout/layout.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import {
    SectionModalDefault_Prefab,
    SectionModalDefault_Input_Prefab
} from "../../ui/Prefabs/prefab.section";

import { useMemo } from "react";
import { useInputValue, useInputStore } from "../../../hook/useInputStore.Hooks.jsx";
import { AccountServiceInstance } from "../../../api/services/accountService.jsx";
import { useAuth } from "../../../hook/useAuth.jsx";

const AuthCreateModal = ({ step }) => {
    const { nextStep, setStep, closeAll } = useModalActions();
    const { getField, setField } = useModalData();
    const { getValue } = useInputStore();
    const { completeAccountSetup } = useAuth();

    // 🔥 значения из InputStore
    const name = useInputValue("name");
    const password = useInputValue("password");
    const repeat = useInputValue("repeatPassword");

    // ===============================
    // VALIDATION
    // ===============================
    const nameStatus = useMemo(() => {
        const v = (name ?? "").trim();
        if (!v) return "idle";
        if (v.length <= 3) return "short";
        if (v.toLowerCase() === "admin") return "taken";
        return "idle";
    }, [name]);

    const passStatus = useMemo(() => {
        if (!password) return "idle";
        return password.length < 6 ? "weak" : "idle";
    }, [password]);

    const repeatStatus = useMemo(() => {
        if (!repeat) return "mismatch";
        return repeat === password ? "idle" : "mismatch";
    }, [repeat, password]);

    // ===============================
    // ACTIONS
    // ===============================
    const commitField = (field, value) => {
        setField(field, value);
        nextStep();
    };

    const handleRegister = async () => {
        try {
            // 🔥 Получаем актуальные значения напрямую из InputStore
            const actualName = getValue("name");
            const actualPassword = getValue("password");

            const result = await AccountServiceInstance.createAccount(
                actualName,
                actualPassword
            );

            if (result.success) {
                await completeAccountSetup({
                    ...result.account,
                    password: actualPassword,
                });
                closeAll();
            } else {
                console.error("Ошибка регистрации:", result.error);
            }
        } catch (err) {
            console.error("❌ Ошибка при регистрации:", err);
        }
    };

    // ===============================
    // RENDER
    // ===============================
    const render = () => {
        switch (step) {
            case 0:
                return (
                    <SectionModalDefault_Prefab
                        title={"Осталось\nчуть-чуть"}
                        description="Нам нужно чтобы вы указали важные данные для завершения регистрации"
                    >
                        <Layout orientation="vertical" gap="8px">
                            <ButtonStandartPrefab title="Закончить" onClick={nextStep} />
                            <ButtonStandartPrefab
                                variant="secondary"
                                title="У меня есть аккаунт"
                                onClick={() => setStep(6)}
                            />
                        </Layout>
                    </SectionModalDefault_Prefab>
                );

            case 1:
                return (
                    <SectionModalDefault_Input_Prefab
                        id="name"
                        placeholder="моя метка"
                        description="Как к вам обращаться в Метке?"
                        tip={
                            nameStatus === "short"
                                ? "Минимум 4 символа"
                                : nameStatus === "taken"
                                    ? "Имя занято"
                                    : ""
                        }
                        colorTip={nameStatus !== "idle" ? "var(--color-red)" : ""}
                    >
                        <ButtonStandartPrefab
                            disabled={nameStatus !== "idle"}
                            title="Продолжить"
                            onClick={() => commitField("name", name)}
                        />
                    </SectionModalDefault_Input_Prefab>
                );

            case 2:
                return (
                    <SectionModalDefault_Input_Prefab
                        id="password"
                        placeholder="Пароль"
                        description="Придумайте пароль"
                        tip={passStatus === "weak" ? "Минимум 6 символов" : ""}
                        colorTip={passStatus !== "idle" ? "var(--color-red)" : ""}
                    >
                        <ButtonStandartPrefab
                            disabled={passStatus !== "idle"}
                            title="Продолжить"
                            onClick={() => commitField("password", password)}
                        />
                    </SectionModalDefault_Input_Prefab>
                );

            case 3:
                return (
                    <SectionModalDefault_Input_Prefab
                        id="repeatPassword"
                        placeholder="Повторите пароль"
                        description="Введите пароль ещё раз"
                        tip={repeatStatus === "mismatch" ? "Пароли не совпадают" : ""}
                        colorTip={repeatStatus !== "idle" ? "var(--color-red)" : ""}
                    >
                        <ButtonStandartPrefab
                            disabled={repeatStatus !== "idle"}
                            title="Зарегистрироваться"
                            onClick={handleRegister}
                        />
                    </SectionModalDefault_Input_Prefab>
                );

            case 4:
                return (
                    <div style={{ padding: 16 }}>
                        <div>name: {getField("name")}</div>
                        <div>password: {getField("password")}</div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <Layout orientation="vertical" className="no-content-view" gap="100px">
            {render()}
        </Layout>
    );
};

AuthCreateModal.maxSteps = 6;
export default AuthCreateModal;
