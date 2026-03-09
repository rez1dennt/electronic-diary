import { useEffect } from "react";
import { useModalActions } from "../../../context/modalContext";
import { useModalData } from "../../../hook/useModalData";
import { Layout } from "../../ui/layout/layout.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import { SectionModalPrefab } from "../../ui/Prefabs/prefab.section";
import { SuggestionInputHeaderPrefab } from "../../ui/Prefabs/prefab.input.jsx";
import { Text } from "../../ui/text/text.jsx";
import { MetaText } from "../../ui/TextMeta/TextMeta.jsx";
import { DocumentServiceInstance } from "../../../api/services/documentService.jsx";
import { useInputStore } from "../../../hook/useInputStore.Hooks.jsx";
import { isValidDateInput } from "../../Plugins/Functions.jsx";

const CheckDocuments = ({ step }) => {
    const { setStep, nextStep, closeModal } = useModalActions();
    const { setField, getField } = useModalData();
    const store = useInputStore();

    const date = getField("date");
    const type = getField("type");
    const status = getField("status"); // "request" | "view"
    const student_name = getField("student");
    const uid = getField("uid");
    const group_uid = getField("group_uid");
    const mode = getField("mode");
    const start_date = getField("start_date");
    const documentKind = getField("documentKind");
    const onUpsertDocument = getField("onUpsertDocument");
    const onRemoveDocument = getField("onRemoveDocument");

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

    const handleApprove = async () => {
        try {
            if (!(status === "request")) {
                return Error("hello");
            } 

            const res = await DocumentServiceInstance.approveDocument(group_uid, uid);

            if (res.success) {
                if (res.document) {
                    onUpsertDocument?.(res.document);
                }
                closeModal(true);
            }
        } catch (e) {
            console.log(e)
        }
    }

    const handleRemove = async () => {
        try {
            let res = null;
            if (status === "request") {
                res = await DocumentServiceInstance.deleteDocument(group_uid, uid, null);
            } else {
                res = await DocumentServiceInstance.deleteDocument(group_uid, null, uid);
            }

            if (res.success) {
                if (Array.isArray(res.removed) && res.removed.length > 0) {
                    onRemoveDocument?.(res.removed);
                } else {
                    onRemoveDocument?.({ uid, type: documentKind });
                }

                if (res.document) {
                    onUpsertDocument?.(res.document);
                }

                closeModal(true);
            }
        } catch (e) {
            console.log(e)
        }
    }

    const handleCloseDate = async () => {
        try {
            const end_date = store.getValue("closeDate");
            if (status === "request") {
                return Error("request");
            }

            if (!start_date) {
                return Error("date");
            }

            if (end_date && !isValidDateInput(end_date)) {
                console.warn("Invalid end date format");
                return;
            }

            const res = await DocumentServiceInstance.changeDates(group_uid, uid, start_date, end_date);

            if (res.success) {
                if (res.document) {
                    onUpsertDocument?.(res.document);
                }
                closeModal(true);
            }
        } catch (e) {
            console.log(e)
        }
    }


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
                                    onClick={handleApprove}
                                />

                                <ButtonStandartPrefab
                                    variant="transparent"
                                    isCapsule={true}
                                    title="Отклонить"
                                    onClick={handleRemove}
                                />
                            </Layout>
                        ) : (
                            <ButtonStandartPrefab
                                variant="primary"
                                isCapsule={true}
                                title="Отменить"
                                    onClick={handleRemove}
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
                                            onClick={() => {setStep(2)}}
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
                                            onClick={handleRemove}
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
                                                onClick={handleRemove}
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
                                                onClick={() => { setStep(2) }}
                                        />

                                        <ButtonStandartPrefab
                                            variant="transparent"
                                            isCapsule={true}
                                            title="Удалить"
                                                onClick={handleRemove}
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
                                                    onClick={handleRemove}
                                        />
                                    </>
                                )}
                            </Layout>
                        )}
                    </SectionModalPrefab>
                );

            case 2:
                return (
                    <SectionModalPrefab
                    header={
                        <SuggestionInputHeaderPrefab
                                id="closeDate"
                            placeholder="когда выздоровели? (дд.мм.гггг)"
                        />
                    }
                        description={
                            <Text size="default" dimmed={true}>
                                Указывайте дату в формате дд.мм.гггг
                            </Text>
                        }
                    >
                        <Layout orientation="vertical" gap="10px">
                            <ButtonStandartPrefab
                                variant="primary"
                                isCapsule={true}
                                title="Сохранить"
                                onClick={handleCloseDate}
                            />
                        </Layout>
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
