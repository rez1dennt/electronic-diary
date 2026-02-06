import { useModalActions } from "../../../context/modalContext";
import { useModalData } from "../../../hook/useModalData";
import { Layout } from "../../ui/layout/layout.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import { InputSuggestionsProvider } from "../../../context/InputSuggestionsContext.jsx";
import {
    SectionModalDefault_Prefab,
    SectionModalDefault_Input_Prefab
} from "../../ui/Prefabs/prefab.section";
import { useCallback, useEffect, useRef, useState } from "react";
import { AccountServiceInstance } from "../../../api/services/accountService.jsx";

const AuthCreateModal = ({ step }) => {
    const { nextStep, setStep } = useModalActions();
    const { getField, setField } = useModalData();

    const nameRef = useRef(null);
    const passRef = useRef(null);
    const repeatRef = useRef(null);

    const [localName, setLocalName] = useState("");
    const [localPass, setLocalPass] = useState("");
    const [localRepeat, setLocalRepeat] = useState("");

    // отдельные статусы (а не один на всё)
    const [nameStatus, setNameStatus] = useState("idle");     // idle | short | taken
    const [passStatus, setPassStatus] = useState("idle");     // idle | weak
    const [repeatStatus, setRepeatStatus] = useState("mismatch"); // idle | mismatch

    /* ---------- STEP INIT (только по step) ---------- */
    useEffect(() => {
        if (step === 1) {
            const v = getField("name") ?? "";
            setLocalName(v);
            setNameStatus(v.trim().length > 3 ? "idle" : "short");
        }

        if (step === 2) {
            const v = getField("password") ?? "";
            setLocalPass(v);
            setPassStatus(v.length >= 6 ? "idle" : "weak");
        }

        if (step === 3) {
            // повтор пароля всегда начинаем пустым
            setLocalRepeat("");
            setRepeatStatus("mismatch");
        }
        // ВАЖНО: намеренно зависим только от step,
        // иначе getField может триггерить эффект и перетирать ввод.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step]);

    /* ---------- HANDLERS ---------- */
    const handleNameChange = useCallback((e) => {
        const v = e.target.value;
        setLocalName(v);

        const trimmed = v.trim();
        if (trimmed.length <= 3) {
            setNameStatus("short");
            return;
        }

        // пример проверки "занято"
        if (trimmed.toLowerCase() === "admin") {
            setNameStatus("taken");
            return;
        }

        setNameStatus("idle");
    }, []);

    const handlePassChange = useCallback((e) => {
        const v = e.target.value;
        setLocalPass(v);
        setPassStatus(v.length >= 6 ? "idle" : "weak");
    }, []);

    const handleRepeatChange = useCallback((e) => {
        const v = e.target.value;
        setLocalRepeat(v);

        const realPass = localPass || (getField("password") ?? "");
        setRepeatStatus(v === realPass ? "idle" : "mismatch");
    }, [localPass, getField]);

    /* ---------- SUBMIT ---------- */
    const handleNextField = useCallback((value, field) => {
        setField(field, value);
        nextStep();
    }, [nextStep, setField]);

    const handleNameNext = useCallback(() => {
        const current = (nameRef.current?.value ?? localName).trim();

        if (current.length <= 3) {
            setNameStatus("short");
            return;
        }

        if (current.toLowerCase() === "admin") {
            setNameStatus("taken");
            return;
        }

        handleNextField(current, "name");
    }, [localName, handleNextField]);

    const handlePassNext = useCallback(() => {
        const current = (passRef.current?.value ?? localPass);

        if (current.length < 6) {
            setPassStatus("weak");
            return;
        }

        handleNextField(current, "password");
    }, [localPass, handleNextField]);

    const handleRepeatNext = useCallback(async () => {
        const realPass = localPass || (getField("password") ?? "");
        const current = (repeatRef.current?.value ?? localRepeat);

        if (current !== realPass) {
            setRepeatStatus("mismatch");
            return;
        }

        try {
            const result = await AccountServiceInstance.createAccount(
                getField('username'),
                getField('password')
            );

            if (result.success) {
                const enc_key = await DatabaseManager.get("keys", "account_enc_key")
                const enc_iv = await DatabaseManager.get("keys", "account_iv")
                const enc_salt = await DatabaseManager.get("keys", "account_salt")

                const key = await decryptPrivateKeyWithPassword(enc_key, enc_iv, password, enc_salt);

                if (key) {
                    await DatabaseManager.set("data", "private_key", key)
                }

                // Перезагружаем страницу для обновления состояния
                window.location.href = '/account';
            } else {
                console.error("Ошибка регистрации:", result.error);
            }
        } catch (err) {
            console.error("❌ Ошибка при регистрации:", err);
        }
    }, [localPass, localRepeat, nextStep, getField]);

    /* ---------- RENDER ---------- */
    const render = () => {
        switch (step) {
            case 0:
                return (
                        <SectionModalDefault_Prefab
                            title={"Осталось\nчуть-чуть"}
                            description="Нам нужно чтобы вы указали важные данные для завершения регистрации "
                        >
                            <Layout orientation="vertical" gap="8px">
                                <ButtonStandartPrefab
                                    weight="medium"
                                    size="small"
                                    variant="primary"
                                    title="Закончить"
                                    onClick={nextStep}
                                />
                                <ButtonStandartPrefab
                                    size="small"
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
                            ref={nameRef}
                            id="name"
                            value={localName}
                            onChange={handleNameChange}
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
                                onClick={handleNameNext}
                            />
                        </SectionModalDefault_Input_Prefab>
                );

            case 2:
                return (
                    <SectionModalDefault_Input_Prefab
                        ref={passRef}
                        id="password"
                        value={localPass}
                        onChange={handlePassChange}
                        placeholder="Пароль"
                        description="Придумайте пароль"
                        tip={passStatus === "weak" ? "Минимум 6 символов" : ""}
                        colorTip={passStatus !== "idle" ? "var(--color-red)" : ""}
                    >
                        <ButtonStandartPrefab
                            disabled={passStatus !== "idle"}
                            title="Продолжить"
                            onClick={handlePassNext}
                        />
                    </SectionModalDefault_Input_Prefab>
                );

            case 3:
                return (
                    <SectionModalDefault_Input_Prefab
                        ref={repeatRef}
                        id="repeatPassword"
                        value={localRepeat}
                        onChange={handleRepeatChange}
                        placeholder="Повторите пароль"
                        description="Введите пароль ещё раз"
                        tip={repeatStatus === "mismatch" ? "Пароли не совпадают" : ""}
                        colorTip={repeatStatus !== "idle" ? "var(--color-red)" : ""}
                    >
                        <ButtonStandartPrefab
                            disabled={repeatStatus !== "idle"}
                            title="Продолжить"
                            onClick={handleRepeatNext}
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

    return <InputSuggestionsProvider>
        <Layout orientation="vertical" className="no-content-view" gap="100px">
            {render()}
        </Layout>
    </InputSuggestionsProvider>;
};

AuthCreateModal.maxSteps = 6;
export default AuthCreateModal;
