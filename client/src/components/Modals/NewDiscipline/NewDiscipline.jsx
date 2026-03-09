import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useModalActions } from "../../../context/modalContext";
import { useModalData } from "../../../hook/useModalData";

import { Layout } from "../../ui/layout/layout.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import {
    SectionModalDefault_Prefab
} from "../../ui/Prefabs/prefab.section";

import { SuggestionInputPrefab } from "../../ui/Prefabs/prefab.input";
import { DatabaseManager } from "../../Plugins/Storage/DatabaseManager.jsx";
import { useInputStore } from "../../../hook/useInputStore.Hooks";
import { DisciplineServiceInstance } from "../../../api/services/disciplineService.jsx";

// ===============================
const normalize = (s) => String(s ?? "").trim().toLowerCase();
const INPUT_ID = "discipline_name";
// ===============================

const NewDisciplineModal = ({ step }) => {
    const { closeModal } = useModalActions();
    const { getField, setField } = useModalData();
    const inputStore = useInputStore();

    const [publicDisciplines, setPublicDisciplines] = useState([]);
    const [loading, setLoading] = useState(false);

    const addedDisciplines = getField("added_disciplines") ?? [];
    const group_uid = getField("group_uid");

    // ===============================
    // load public disciplines
    // ===============================
    useEffect(() => {
        (async () => {
            const list = await DatabaseManager.get("data", "public_disciplines");
            setPublicDisciplines(list ?? []);
        })();
    }, []);

    // ===============================
    // current input value (ИЗ STORE)
    // ===============================
    const inputValue = inputStore.getValue(INPUT_ID);

    // ===============================
    // suggestions
    // ===============================
    const suggestions = useMemo(
        () => publicDisciplines.map(d => d.name),
        [publicDisciplines]
    );

    // ===============================
    // find match in public
    // ===============================
    const matchPublicDiscipline = async (value, publicDisciplines) => {
        const n = normalize(value);
        if (!n) return null;
        

        return publicDisciplines.find(d =>
            normalize(d.name) === n
        ) || null;
    };

    // ===============================
    // add to local list
    // ===============================
    const addToList = useCallback(async () => {
        const value = inputStore.getValue(INPUT_ID).trim();
        if (!value) return;
        const publicDisciplines = await DatabaseManager.get("data", "public_disciplines")

        let discipline;
        const matchedPublic = await matchPublicDiscipline(value, publicDisciplines);

        if (matchedPublic) {
            discipline = {
                public_id: matchedPublic.id,
                name: matchedPublic.name,
                description: matchedPublic.description ?? ""
            };
        } else {
            discipline = {
                name: value,
                description: ""
            };
        }

        setField("added_disciplines", [...addedDisciplines, discipline]);
        console.log([...addedDisciplines, discipline])
        inputStore.setValue(INPUT_ID, "");
    }, [matchPublicDiscipline, addedDisciplines, setField, inputStore, DatabaseManager]);

    // ===============================
    // send to server
    // ===============================
    const submit = useCallback(async () => {
        if (!group_uid) return;
        if (!addedDisciplines.length) return;

        try {
            setLoading(true);
            const results = await DisciplineServiceInstance.addDisciplines(group_uid, addedDisciplines);
            const createdDisciplines = results
                .filter(result => result?.success && result.data)
                .map(result => result.data);

            if (createdDisciplines.length > 0) {
                const onCreatedDisciplines = getField("onCreatedDisciplines");
                onCreatedDisciplines?.(createdDisciplines);
                closeModal(createdDisciplines);
            }
        } catch (err) {
            console.error("Add disciplines error:", err);
        } finally {
            setLoading(false);
        }
    }, [group_uid, addedDisciplines, closeModal, getField]);

    // ===============================
    // render
    // ===============================
    if (step !== 0) return null;

    return (
        <SectionModalDefault_Prefab
            title="Добавление дисциплины"
            description="Введите название дисциплины"
        >
            <Layout orientation="vertical" gap="20px">

                <SuggestionInputPrefab
                    id={INPUT_ID}
                    placeholder="Например: Математика"
                    suggestions={suggestions}
                />

                <Layout orientation="vertical" gap="10px">
                    <ButtonStandartPrefab
                        title="Добавить в список"
                        onClick={addToList}
                        variant="secondary"
                    />

                    <ButtonStandartPrefab
                        title={loading ? "Отправка..." : "Добавить"}
                        onClick={submit}
                        disabled={loading || !addedDisciplines.length}
                    />
                </Layout>

            </Layout>
        </SectionModalDefault_Prefab>
    );
};

NewDisciplineModal.maxSteps = 1;
export default NewDisciplineModal;
