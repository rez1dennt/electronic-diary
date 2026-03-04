import { useModalActions } from "../../../context/modalContext";
import { useModalData } from "../../../hook/useModalData";
import { Layout } from "../../ui/layout/layout.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import {
    SectionModalDefault_Input_Prefab
} from "../../ui/Prefabs/prefab.section";

import { useMemo } from "react";
import { useInputValue, useInputStore } from "../../../hook/useInputStore.Hooks.jsx";
import { InviteServiceInstance } from "../../../api/services/inviteService.jsx";
import { generateHash } from "../../../api/services/cryptoService.jsx";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hook/useAuth.jsx";

const InviteCheck = ({ step }) => {
    const { nextStep, closeAll } = useModalActions();
    const { setField, getField } = useModalData();
    const { setValue, getValue } = useInputStore();
    const { loadUserGroups } = useAuth();
    const navigate = useNavigate();

    // значения из InputStore
    const code = useInputValue("checkInvite");
    const number = useInputValue("password");

    // ===============================
    // VALIDATION
    // ===============================
    const codeStatus = useMemo(() => {
        const v = (code ?? "").trim();
        if (!v) return "empty";
        return "ok";
    }, [code]);

    const numberStatus = useMemo(() => {
        if (!number) return "empty";
        const v = Number(number);
        if (!Number.isInteger(v)) return "invalid";
        if (v <= 0) return "zero";
        return "ok";
    }, [number]);

    // ===============================
    // ACTIONS
    // ===============================
    const handleCheckCode = () => {
        setField("inviteCode", code);
        nextStep();
    };

    const handleCheckNumber = async () => {
        try {
            const token = getField("token");
            const salt = getField("salt");
            const inviteCode = getValue("checkInvite");

            const joinHash = await generateHash(String(inviteCode) + String(number), salt);
            const codeHash = await generateHash(String(inviteCode), salt);

            const res = await InviteServiceInstance.checkInvite(
                token,
                joinHash,
                codeHash
            );

            if (res?.success) {
                closeAll();
                loadUserGroups();
                navigate("/account");
                return;
            } else {
                console.error("Инвайт не принят:", res);
            }
        } catch (e) {
            console.error("Ошибка при проверке инвайта:", e);
        }
    };

    // ===============================
    // RENDER
    // ===============================
    const render = () => {
        switch (step) {
            case 0:
                return (
                    <SectionModalDefault_Input_Prefab
                        id="checkInvite"
                        placeholder="секретный код"
                        description="Введите код который вам сказали"
                        tip={codeStatus === "empty" ? "Введите код" : ""}
                        colorTip={codeStatus !== "ok" ? "var(--color-red)" : ""}
                    >
                        <ButtonStandartPrefab
                            disabled={codeStatus !== "ok"}
                            title="Продолжить"
                            onClick={handleCheckCode}
                        />
                    </SectionModalDefault_Input_Prefab>
                );

            case 1:
                return (
                    <SectionModalDefault_Input_Prefab
                        id="password"
                        placeholder="порядковый номер"
                        description="Какой номер у вас в группе?"
                        tip={
                            numberStatus === "zero"
                                ? "Номер должен быть больше 0"
                                : numberStatus === "invalid"
                                    ? "Введите число"
                                    : numberStatus === "empty"
                                        ? "Введите номер"
                                        : ""
                        }
                        colorTip={numberStatus !== "ok" ? "var(--color-red)" : ""}
                        onChange={(e) => {
                            const val = e.target.value;
                            if (/^\d*$/.test(val)) {
                                setValue("password", val);
                            }
                        }}
                    >
                        <ButtonStandartPrefab
                            disabled={numberStatus !== "ok"}
                            title="Продолжить"
                            onClick={handleCheckNumber}
                        />
                    </SectionModalDefault_Input_Prefab>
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

InviteCheck.maxSteps = 6;
export default InviteCheck;