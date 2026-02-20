import React, { useCallback, useEffect, useMemo } from "react";
import { useModalActions } from "../../../context/modalContext";
import { useModalData } from "../../../hook/useModalData";

import { Layout } from "../../ui/layout/layout.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import {
    SectionModalDefault_Prefab,
    SectionModalDefault_Input_Prefab
} from "../../ui/Prefabs/prefab.section";

import { SuggestionInputPrefab } from "../../ui/Prefabs/prefab.input";
import DropdownMenu from "../../ui/DropdownMenu/DropdownMenu";

import { useInputStore, useInputValue } from "../../../hook/useInputStore.Hooks.jsx";
import { CardView } from "../../ui/CardViewer/cardView.jsx";
import { CardStandartCapsulePrefab } from "../../ui/Prefabs/prefab.cards.jsx";
import { GroupServiceInstance } from "../../../api/services/groupService.jsx";
import { DatabaseManager } from "../../Plugins/Storage/DatabaseManager.jsx";
import { useAuth } from "../../../hook/useAuth.jsx";

// ===============================
// helpers
// ===============================
const createStudent = () => ({
    id: crypto.randomUUID(),
    name: "",
    subgroup: ""
});

const createSubgroup = () => ({
    id: crypto.randomUUID(),
    value: ""
});

const ensureTrailingEmptySubgroup = (arr) => {
    if (!arr || arr.length === 0) return [createSubgroup()];
    const last = arr[arr.length - 1];
    return last?.value?.trim() ? [...arr, createSubgroup()] : arr;
};

const ensureTrailingEmptyStudent = (arr) => {
    if (!arr || arr.length === 0) return [createStudent()];
    const last = arr[arr.length - 1];
    return last?.name?.trim() ? [...arr, createStudent()] : arr;
};

const generateUid = () => crypto.randomUUID();

// стабильный ключ по id, чтобы сравнивать массивы без глубокого сравнения
const idsKey = (arr) => (arr ?? []).map((x) => x.id).join("|");

const NewGroup = ({ step }) => {
    const { nextStep, setStep } = useModalActions();
    const { setField, getField } = useModalData();
    const { getValue, setValue } = useInputStore();
    const { loadUserGroups } = useAuth();

    const collegeName = useInputValue("college");
    const ownerStudentId = getField("ownerStudentId");

    // ===============================
    // RAW state from modalData
    // ===============================
    const rawSubgroups = getField("subgroups") ?? [];
    const rawStudents = getField("students") ?? [];

    // ===============================
    // UI state (always has trailing empty row)
    // ===============================
    const subgroups = useMemo(() => {
        const base = rawSubgroups.length ? rawSubgroups : [createSubgroup()];
        return ensureTrailingEmptySubgroup(base);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [idsKey(rawSubgroups), rawSubgroups?.[rawSubgroups.length - 1]?.value]);

    const students = useMemo(() => {
        const base = rawStudents.length ? rawStudents : [createStudent()];
        return ensureTrailingEmptyStudent(base);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [idsKey(rawStudents), rawStudents?.[rawStudents.length - 1]?.name]);

    // ===============================
    // 🔥 IMPORTANT FIX:
    // Persist "virtual trailing empty row" into modalData
    // so commit/remove works with real data.
    // ===============================
    useEffect(() => {
        if (step !== 5) return;
        const current = getField("subgroups") ?? [];
        if (idsKey(current) !== idsKey(subgroups)) {
            setField("subgroups", subgroups);
        }
    }, [step, subgroups, getField, setField]);

    useEffect(() => {
        if (step !== 6) return;
        const current = getField("students") ?? [];
        if (idsKey(current) !== idsKey(students)) {
            setField("students", students);
        }
    }, [step, students, getField, setField]);

    // ===============================
    // sync modalData -> store (so inputs show saved values)
    // ===============================
    useEffect(() => {
        if (step !== 5) return;

        subgroups.forEach((g) => {
            const key = `subgroup_${g.id}`;
            const v = g.value ?? "";
            if (getValue(key) !== v) setValue(key, v);
        });
    }, [step, subgroups, getValue, setValue]);

    useEffect(() => {
        if (step !== 6) return;

        students.forEach((s) => {
            const key = `student_${s.id}`;
            const v = s.name ?? "";
            if (getValue(key) !== v) setValue(key, v);
        });
    }, [step, students, getValue, setValue]);

    // ===============================
    // SUBGROUPS: save on blur (FIXED)
    // ===============================
    const commitSubgroup = useCallback((subgroupId) => {
        const key = `subgroup_${subgroupId}`;
        const value = (getValue(key) ?? "").trim();

        let current = getField("subgroups") ?? [createSubgroup()];

        // если id не найден (на всякий) — добавим
        if (!current.some((g) => g.id === subgroupId)) {
            current = [...current, { id: subgroupId, value: "" }];
        }

        const updated = current.map((g) =>
            g.id === subgroupId ? { ...g, value } : g
        );

        setField("subgroups", ensureTrailingEmptySubgroup(updated));
    }, [getField, setField, getValue]);

    // удалить ровно одну последнюю заполненную, хвост пустой оставить
    const removeLastSubgroup = useCallback(() => {
        let current = getField("subgroups") ?? [];

        // 1) убрать пустые с конца
        while (current.length && !(current[current.length - 1].value ?? "").trim()) {
            current = current.slice(0, -1);
        }

        // 2) убрать одну последнюю заполненную
        if (current.length) current = current.slice(0, -1);

        setField("subgroups", ensureTrailingEmptySubgroup(current));
    }, [getField, setField]);

    // ===============================
    // STUDENTS: save on blur (FIXED)
    // ===============================
    const commitStudentName = useCallback((studentId) => {
        const key = `student_${studentId}`;
        const name = (getValue(key) ?? "").trim();

        let current = getField("students") ?? [createStudent()];

        if (!current.some((s) => s.id === studentId)) {
            current = [...current, { id: studentId, name: "", subgroup: "" }];
        }

        const updated = current.map((s) =>
            s.id === studentId ? { ...s, name } : s
        );

        setField("students", ensureTrailingEmptyStudent(updated));
    }, [getField, setField, getValue]);

    const updateStudentSubgroup = useCallback((studentId, subgroup) => {
        let current = getField("students") ?? [createStudent()];

        if (!current.some((s) => s.id === studentId)) {
            current = [...current, { id: studentId, name: "", subgroup: "" }];
        }

        const updated = current.map((s) =>
            s.id === studentId ? { ...s, subgroup } : s
        );

        setField("students", ensureTrailingEmptyStudent(updated));
    }, [getField, setField]);

    // удалить ровно одного последнего заполненного студента, хвост пустой оставить
    const removeLastStudent = useCallback(() => {
        let current = getField("students") ?? [];

        // 1) убрать пустые с конца
        while (current.length && !(current[current.length - 1].name ?? "").trim()) {
            current = current.slice(0, -1);
        }

        // 2) убрать одного последнего заполненного
        if (current.length) current = current.slice(0, -1);

        setField("students", ensureTrailingEmptyStudent(current));
    }, [getField, setField]);

    // ===============================
    // build final data
    // ===============================
    const buildGroupData = () => {
        const groupName = getValue("groupName")?.trim();
        const subgroupsRaw = getField("subgroups") ?? [];
        const studentsRaw = getField("students") ?? [];
        const ownerId = getField("ownerStudentId");

        // ===============================
        // 1. Очистка подгрупп
        // ===============================
        let subgroupsClean = subgroupsRaw
            .map(g => (g.value ?? "").trim())
            .filter(Boolean);

        // 🔒 защита: если нет подгрупп — создаём дефолт
        if (subgroupsClean.length === 0) {
            subgroupsClean = ["Без подгруппы"];
        }

        // ===============================
        // 2. Студенты + защита subgroup_index
        // ===============================
        const studentsWithUid = studentsRaw
            .filter(s => (s.name ?? "").trim())
            .map((s, index) => {
                const subgroupName = (s.subgroup ?? "").trim();
                let subgroupIndex = subgroupsClean.indexOf(subgroupName);

                // 🔒 защита: если подгруппа не найдена → 0
                if (subgroupIndex === -1) {
                    subgroupIndex = 0;
                }

                return {
                    id: s.id,
                    name: (s.name ?? "").trim(),
                    subgroup: subgroupIndex,
                    uid: generateUid(),
                    index
                };
            });

        const ownerStudentUid =
            studentsWithUid.find(s => s.id === ownerId)?.uid ?? null;

        // ===============================
        // 3. API payload
        // ===============================
        const apiPayload = {
            group_name: groupName,
            group_type: "study",
            owner_student_uid: ownerStudentUid,
            max_students: studentsWithUid.length,

            subgroups: subgroupsClean.map((name, index) => ({
                name,
                index,
            })),

            students: studentsWithUid.map(s => ({
                uid: s.uid,
                subgroup_index: s.subgroup,
            })),
        };

        // ===============================
        // 4. Backup payload
        // ===============================
        const backupPayload = {
            group_name: groupName,
            group_type: "study",
            subgroups: subgroupsClean,
            students: studentsWithUid.map(({ id, ...rest }) => rest),
            owner_student_uid: ownerStudentUid,
            max_students: studentsWithUid.length
        };

        return { apiPayload, backupPayload };
    };



    // ===============================
    // render
    // ===============================
    const render = () => {
        switch (step) {
            case 0:
                return (
                    <SectionModalDefault_Prefab title="Кто вы?" description="Выберите вашу роль">
                        <Layout orientation="vertical" gap="8px">
                            <ButtonStandartPrefab
                                title="Староста"
                                onClick={() => { setField("role", "leader"); nextStep(); }}
                            />
                            <ButtonStandartPrefab
                                title="Студент"
                                variant="secondary"
                                onClick={() => { setField("role", "student"); nextStep(); }}
                            />
                        </Layout>
                    </SectionModalDefault_Prefab>
                );

            case 1:
                return (
                    <SectionModalDefault_Input_Prefab
                        id="college"
                        placeholder="Название учебного заведения"
                        description="Где вы обучаетесь?"
                    >
                        <ButtonStandartPrefab title="Продолжить" onClick={nextStep} />
                    </SectionModalDefault_Input_Prefab>
                );

            case 2:
                if (getField("role") === "student") {
                    return (
                        <SectionModalDefault_Prefab
                            title={`Ваше заведение привязан ${collegeName}`}
                            description="Ваше заведение работает через отдельного бота"
                        >
                            <ButtonStandartPrefab
                                title="Перейти"
                                onClick={() => window.open("https://t.me", "_blank")}
                            />
                        </SectionModalDefault_Prefab>
                    );
                }

                return (
                    <SectionModalDefault_Input_Prefab
                        id="groupName"
                        placeholder="Полное название группы"
                        description="Название группы"
                    >
                        <ButtonStandartPrefab title="Продолжить" onClick={nextStep} />
                    </SectionModalDefault_Input_Prefab>
                );

            case 3:
                if (getField("role") === "student") {
                    return (
                        <SectionModalDefault_Prefab
                            title="Заведение не найдено"
                            description="Запросите ссылку на вход в группу"
                        >
                            <ButtonStandartPrefab title="Понятно" onClick={nextStep} />
                        </SectionModalDefault_Prefab>
                    );
                }

                return (
                    <SectionModalDefault_Input_Prefab
                        id="groupPassword"
                        placeholder="Пароль группы"
                        description="Никому его не сообщайте"
                    >
                        <ButtonStandartPrefab title="Продолжить" onClick={nextStep} />
                    </SectionModalDefault_Input_Prefab>
                );

            case 4:
                return (
                    <SectionModalDefault_Input_Prefab
                        id="repeatPassword"
                        placeholder="Повторите пароль"
                        description="Проверяем, как запомнили"
                    >
                        <ButtonStandartPrefab title="Продолжить" onClick={nextStep} />
                    </SectionModalDefault_Input_Prefab>
                );

            case 5:
                return (
                    <SectionModalDefault_Prefab title="Подгруппы" description="Назовите ваши подгруппы">
                        <Layout orientation="vertical" gap="30px">
                            <Layout orientation="vertical" gap="15px">
                                {subgroups.map((g) => (
                                    <SuggestionInputPrefab
                                        key={g.id}
                                        id={`subgroup_${g.id}`}
                                        placeholder="Подгруппа"
                                        textSize="header-card"
                                        textWeight="semibold"
                                        onBlur={() => commitSubgroup(g.id)}
                                    />
                                ))}
                            </Layout>

                            <Layout orientation="vertical" gap="10px">
                                <ButtonStandartPrefab
                                    title="Удалить последнюю"
                                    variant="secondary"
                                    onClick={removeLastSubgroup}
                                />
                                <ButtonStandartPrefab title="Продолжить" onClick={nextStep} />
                            </Layout>
                        </Layout>
                    </SectionModalDefault_Prefab>
                );

            case 6: {
                const subgroupItems = (subgroups ?? [])
                    .map((g) => ({ label: (g.value ?? "").trim(), value: (g.value ?? "").trim() }))
                    .filter((x) => x.value);

                return (
                    <SectionModalDefault_Prefab title="Студенты" description="Настройте ваших студентов">
                        <Layout orientation="vertical" gap="30px">
                            <Layout orientation="vertical" gap="15px">
                                {students.map((s) => (
                                    <Layout key={s.id} orientation="horizontal" space_between={true}>
                                        <SuggestionInputPrefab
                                            id={`student_${s.id}`}
                                            placeholder="Фамилия Имя"
                                            textWeight="semibold"
                                            textSize="header-card"
                                            onBlur={() => commitStudentName(s.id)}
                                        />

                                        <DropdownMenu
                                            items={subgroupItems}
                                            initialValue={s.subgroup}
                                            onValueChange={(value) => updateStudentSubgroup(s.id, value)}
                                        >
                                            Подгруппа
                                        </DropdownMenu>
                                    </Layout>
                                ))}
                            </Layout>

                            <Layout orientation="vertical" gap="10px">
                                <ButtonStandartPrefab
                                    title="Удалить последнего"
                                    variant="secondary"
                                    onClick={removeLastStudent}
                                />
                                <ButtonStandartPrefab title="Продолжить" onClick={nextStep} />
                            </Layout>
                        </Layout>
                    </SectionModalDefault_Prefab>
                );
            }

            // ✅ выбор владельца
            case 7: {
                const validStudents = students.filter((s) => (s.name ?? "").trim());

                return (
                    <SectionModalDefault_Prefab title="Кто владелец группы?" description="Выберите одного человека">
                        <Layout orientation="vertical" gap="20px">
                            <CardView
                                orientation="vertical"
                                select="single"
                                toggle
                                selected={ownerStudentId ? [ownerStudentId] : []}
                                onSelectChange={(ids) => setField("ownerStudentId", ids[0] ?? null)}
                            >
                                {validStudents.map((s) => (
                                    <CardStandartCapsulePrefab
                                        key={s.id}
                                        id={s.id}
                                        title={(s.name ?? "").trim()}
                                        isActive={ownerStudentId === s.id}
                                    />
                                ))}
                            </CardView>

                            {ownerStudentId && (
                                <ButtonStandartPrefab title="Продолжить" onClick={nextStep} />
                            )}
                        </Layout>
                    </SectionModalDefault_Prefab>
                );
            }

            // ✅ сохранение (если надо — тут же вызываешь createGroup, а потом сохраняешь файл)
            case 8:
                return (
                    <SectionModalDefault_Prefab title="Сохраните файл" description="Мы не храним данные на сервере">
                        <ButtonStandartPrefab
                            title="Сохранить"
                            onClick={async () => {
                                const { apiPayload, backupPayload } = buildGroupData();

                                // 🔹 1. Отправка на сервер
                                const res = await GroupServiceInstance.createGroup(apiPayload);
                                if (!res?.success) return;
                                const uid = res.group.uid;
                                await DatabaseManager.set("data", uid, backupPayload);

                                if (!(await DatabaseManager.get("data", uid))) return;

                                // 🔹 2. Сохранение полного файла
                                const blob = new Blob(
                                    [JSON.stringify(backupPayload, null, 2)],
                                    { type: "application/json" }
                                );

                                const url = URL.createObjectURL(blob);
                                const a = document.createElement("a");
                                a.href = url;
                                a.download = `backup_${backupPayload.group_name}_${new Date().toISOString().split("T")[0]}.json`;
                                a.click();
                                URL.revokeObjectURL(url);
                                
                                loadUserGroups();
                                nextStep();
                            }}
                        />
                    </SectionModalDefault_Prefab>
                );

            case 9:
                return (
                    <SectionModalDefault_Prefab title="Группа успешно создана" description="Вы можете продолжить работу">
                        <ButtonStandartPrefab title="Перейти в группу" onClick={() => setStep(0)} />
                    </SectionModalDefault_Prefab>
                );

            default:
                return null;
        }
    };

    return (
        <Layout orientation="vertical" className="no-content-view" gap="60px">
            {render()}
        </Layout>
    );
};

NewGroup.maxSteps = 10;
export default NewGroup;
