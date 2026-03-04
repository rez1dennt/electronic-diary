import { useEffect } from "react";
import { useModalActions } from "../../../context/modalContext";
import { useModalData } from "../../../hook/useModalData";
import { Layout } from "../../ui/layout/layout.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import { SectionModalPrefab } from "../../ui/Prefabs/prefab.section";
import { Text } from "../../ui/text/text.jsx";
import { MetaText } from "../../ui/TextMeta/TextMeta.jsx";

const CheckDocuments = ({ step }) => {
    const { setStep, nextStep, closeAll } = useModalActions();
    const { setField, getField } = useModalData();

    const date = getField("date");
    const type = getField("type");
    const status = getField("status"); // "request" | "view"
    const student_name = getField("student");
    const mode = getField("mode");

    // ===============================
    // SET STEP ON LOAD
    // ===============================
    useEffect(() => {
        if (status === "request") {
            setStep(0);
        }

        if (status === "view") {
            setStep(1);
        }
    }, [status, setStep]);

    // ===============================
    // RENDER
    // ===============================
    const render = () => {
        switch (step) {
            case 0: // заявка
                return (
                    <SectionModalPrefab
                        tip={
                            mode === "moderator" ? (
                                <Text dimmed={true}>ЗАЯВКА</Text>
                            ) : null
                        }
                        header={
                            <Layout orientation="vertical" gap="5px">
                                <Text size="header-section" weight="semibold" as="h2">
                                    {mode === "moderator" && student_name
                                        ? student_name
                                        : type === "sink"
                                            ? "Больничный"
                                            : "Отсутствие"}
                                </Text>

                                <Layout gap="5px">
                                    <MetaText>
                                        {mode === "moderator"
                                            ? type === "sink"
                                                ? "Заболел"
                                                : "Будет отсутствовать"
                                            : "Проверяется"}
                                    </MetaText>

                                    <MetaText>{date}</MetaText>
                                </Layout>
                            </Layout>
                        }
                    >
                        {mode === "moderator" ? (
                            <Layout orientation="vertical" gap="10px">
                                <ButtonStandartPrefab
                                    variant="primary"
                                    isCapsule={true}
                                    title={
                                        type === "sink"
                                            ? "Открыть больничный"
                                            : "Подтвердить"
                                    }
                                />

                                <ButtonStandartPrefab
                                    variant="transparent"
                                    isCapsule={true}
                                    title="Отклонить"
                                />
                            </Layout>
                        ) : (
                            <ButtonStandartPrefab
                                variant="primary"
                                isCapsule={true}
                                title="Отменить"
                            />
                        )}
                    </SectionModalPrefab>
                );

            case 1: // просмотр
                return (
                    <SectionModalPrefab
                        header={
                            <Layout orientation="vertical" gap="5px">
                                <Text size="header-section" weight="semibold" as="h2">
                                    {mode === "moderator" && student_name
                                        ? student_name
                                        : type === "sink"
                                            ? "Больничный"
                                            : "Отсутствие"}
                                </Text>

                                <Layout gap="5px">
                                    <MetaText>
                                        {mode === "moderator"
                                            ? type === "sink"
                                                ? "болеет"
                                                : "будет отсутствовать"
                                            : type === "sink"
                                                ? "открыт"
                                                : "подтверждено"}
                                    </MetaText>

                                    <MetaText>{date}</MetaText>
                                </Layout>
                            </Layout>
                        }
                    >
                        {mode === "moderator" ? (
                            <Layout orientation="vertical" gap="10px">
                                {type === "sink" ? (
                                    <>
                                        <ButtonStandartPrefab
                                            variant="primary"
                                            isCapsule={true}
                                            title="Выздоровел"
                                        />

                                        <ButtonStandartPrefab
                                            variant="secondary"
                                            isCapsule={true}
                                            title="Изменить даты"
                                        />

                                        <ButtonStandartPrefab
                                            variant="transparent"
                                            isCapsule={true}
                                            title="Отклонить"
                                        />
                                    </>
                                ) : (
                                    <>
                                        <ButtonStandartPrefab
                                            variant="secondary"
                                            isCapsule={true}
                                            title="Изменить даты"
                                        />

                                        <ButtonStandartPrefab
                                            variant="transparent"
                                            isCapsule={true}
                                            title="Удалить"
                                        />
                                    </>
                                )}
                            </Layout>
                        ) : (
                            <Layout orientation="vertical" gap="10px">
                                {type === "sink" ? (
                                    <>
                                        <ButtonStandartPrefab
                                            variant="primary"
                                            isCapsule={true}
                                            title="Выздоровел"
                                        />

                                        <ButtonStandartPrefab
                                            variant="transparent"
                                            isCapsule={true}
                                            title="Удалить"
                                        />
                                    </>
                                ) : (
                                    <>
                                        <ButtonStandartPrefab
                                            variant="secondary"
                                            isCapsule={true}
                                            title="Изменить даты"
                                        />

                                        <ButtonStandartPrefab
                                            variant="transparent"
                                            isCapsule={true}
                                            title="Удалить"
                                        />
                                    </>
                                )}
                            </Layout>
                        )}
                    </SectionModalPrefab>
                );

            default:
                return null;
        }
    };

    return (
        <Layout orientation="vertical" className="no-content-view" gap="30px">
            {render()}
        </Layout>
    );
};

CheckDocuments.maxSteps = 6;
export default CheckDocuments;