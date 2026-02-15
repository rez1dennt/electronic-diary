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

const NewGroup = ({ step }) => {
    const { nextStep, setStep } = useModalActions();
    const { setField, getField } = useModalData();

    const { getValue, setValue } = useInputStore();

    // реактивно для текста в Step 2 (student flow)
    const collegeName = useInputValue("college");

    // ===============================
    // state from modalData + ensure last empty
    // ===============================
    const subgroups = useMemo(() => {
        const raw = getField("subgroups") ?? [createSubgroup()];
        return ensureTrailingEmptySubgroup(raw);
    }, [getField]);

    const students = useMemo(() => {
        const raw = getField("students") ?? [createStudent()];
        return ensureTrailingEmptyStudent(raw);
    }, [getField]);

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
    // SUBGROUPS: save on blur
    // ===============================
    const commitSubgroup = useCallback((subgroupId) => {
        const key = `subgroup_${subgroupId}`;
        const value = (getValue(key) ?? "").trim();

        let current = getField("subgroups") ?? [createSubgroup()];

        // обновляем именно этот элемент
        const updated = current.map((g) =>
            g.id === subgroupId ? { ...g, value } : g
        );

        // гарантируем последнюю пустую строку
        const withEmpty = ensureTrailingEmptySubgroup(updated);

        setField("subgroups", withEmpty);
    }, [getField, setField, getValue]);

    const removeLastSubgroup = useCallback(() => {
        let current = getField("subgroups") ?? [createSubgroup()];

        // убираем последний элемент (обычно это пустая строка) — и ещё один "реальный" если есть
        // 1) отрезаем последнюю строку
        current = current.slice(0, -1);

        // 2) если после этого осталось 0 — оставляем одну пустую
        if (current.length === 0) {
            setField("subgroups", [createSubgroup()]);
            return;
        }

        // 3) отрезаем ещё одну (последнюю реальную)
        current = current.slice(0, -1);

        setField("subgroups", ensureTrailingEmptySubgroup(current));
    }, [getField, setField]);

    // ===============================
    // STUDENTS: save on blur
    // ===============================
    const commitStudentName = useCallback((studentId) => {
        const key = `student_${studentId}`;
        const name = (getValue(key) ?? "").trim();

        let current = getField("students") ?? [createStudent()];

        const updated = current.map((s) =>
            s.id === studentId ? { ...s, name } : s
        );

        const withEmpty = ensureTrailingEmptyStudent(updated);
        setField("students", withEmpty);
    }, [getField, setField, getValue]);

    const updateStudentSubgroup = useCallback((studentId, subgroup) => {
        let current = getField("students") ?? [createStudent()];

        const updated = current.map((s) =>
            s.id === studentId ? { ...s, subgroup } : s
        );

        // тут тоже держим пустую строку в конце
        setField("students", ensureTrailingEmptyStudent(updated));
    }, [getField, setField]);

    const removeLastStudent = useCallback(() => {
        let current = getField("students") ?? [createStudent()];

        // убираем последнюю (обычно пустую), потом последнюю реальную
        current = current.slice(0, -1);

        if (current.length === 0) {
            setField("students", [createStudent()]);
            return;
        }

        current = current.slice(0, -1);

        setField("students", ensureTrailingEmptyStudent(current));
    }, [getField, setField]);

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
                            <ButtonStandartPrefab title="Перейти" onClick={() => window.open("https://t.me")} />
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
                                        onBlur={() => commitSubgroup(g.id)} // 🔥 сохраняем по blur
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
                    .map((g) => ({ label: g.value?.trim() || "", value: g.value?.trim() || "" }))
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
                                            onBlur={() => commitStudentName(s.id)} // 🔥 сохраняем по blur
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

            case 7:
                return (
                    <SectionModalDefault_Prefab title="Сохраните файл" description="Мы не храним данные на сервере">
                        <ButtonStandartPrefab title="Сохранить" onClick={nextStep} />
                    </SectionModalDefault_Prefab>
                );

            case 8:
                return (
                    <SectionModalDefault_Prefab title="Группа успешно создана" description="Вы можете продолжить работу">
                        <ButtonStandartPrefab title="Продолжить" onClick={() => setStep(0)} />
                    </SectionModalDefault_Prefab>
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

NewGroup.maxSteps = 9;
export default NewGroup;
