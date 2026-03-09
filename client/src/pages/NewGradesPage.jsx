import { useState, useEffect, useRef } from "react";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { useMedia } from "../hook/useMedia.jsx";
import { SectionInputCountPrefab } from "../components/ui/Prefabs/prefab.section.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { CardTallPrefab, CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { Dots, Pages, usePagedView } from "../components/ui/PageView/PageView.jsx";
import { useStickyGroups } from "../hook/useStickyGroups.jsx";
import { GradesKeyboard } from "../components/GradesPage/Keyboard/Keyboard.jsx";
import { useNavigate, useParams } from "react-router-dom";
import { useGroup } from "../context/GroupContext.jsx";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager.jsx";
import { useContextMenu } from "../hook/useContextMenu";
import { GRADE_MAP } from "../config/gradeMap.jsx";
import { ButtonMicroPrefab } from "../components/ui/Prefabs/prefab.buttons.jsx";

import { GradesServiceInstance } from "../api/services/gradesService";
import { DisciplineServiceInstance } from "../api/services/disciplineService";
import { useInputValue } from "../hook/useInputStore.Hooks";

import "./PagesStyles.scss";

// =====================================================
// 🎯 StudentCard
// =====================================================
const StudentCard = ({ student, grade, setStudentGrade, isDesktop }) => {
    const { openContextMenu } = useContextMenu();

    const handleContextMenu = (e) => {
        e.preventDefault();

        openContextMenu(e.clientX, e.clientY, [
            { label: "Очистить", onClick: () => setStudentGrade(student.student_uid, null) },

            { type: "divider" },

            { label: "Отлично", onClick: () => setStudentGrade(student.student_uid, "5") },
            { label: "Хорошо", onClick: () => setStudentGrade(student.student_uid, "4") },
            { label: "Тройка", onClick: () => setStudentGrade(student.student_uid, "3") },
            { label: "Плохо", onClick: () => setStudentGrade(student.student_uid, "2") },
        ]);
    };

    const gradeData = GRADE_MAP[grade] || GRADE_MAP["null"];

    return (
        <CardStandartPrefab
            key={student.student_uid}
            onContextMenu={handleContextMenu}
            title={student.name || student.student_uid}
            tip={gradeData.title}
            color={gradeData.color}
            className={isDesktop ? "text__nowrap prefab__card_horizontal prefab__card_capsule" : ""}
        />
    );
};

// =====================================================
// 🎯 StudentGroupsView
// =====================================================
const StudentGroupsView = ({ students, subgroups, isDesktop, grades, setStudentGrade }) => {
    if (!students?.length) return null;

    const grouped = subgroups
        .map((name, index) => {
            const groupStudents = students
                .filter(s => Number(s.subgroup_index) === index)
                .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
            return { name, index, students: groupStudents };
        })
        .filter(g => g.students.length > 0);

    return (
        <>
            {grouped.map(group => (
                <div key={group.index}>
                    {group.name && <MetaText className="sticky__scroll">{group.name}</MetaText>}

                    <Layout orientation={isDesktop ? "vertical" : "horizontal"} gap="8px">
                        {group.students.map(student => (
                            <StudentCard
                                key={student.student_uid}
                                student={student}
                                grade={grades[student.student_uid]}
                                setStudentGrade={setStudentGrade}
                                isDesktop={isDesktop}
                            />
                        ))}
                    </Layout>
                </div>
            ))}
        </>
    );
};

// =====================================================
// 🎯 PAGE
// =====================================================
const NewGradesPage = () => {
    const isMobile = useMedia("(max-width: 768px)");
    const isDesktop = !isMobile;

    const pagedView = usePagedView(2);
    const navigate = useNavigate();
    const { groupId } = useParams();
    const { ModeratorStudentsData, currentGroup, disciplines, upsertGrades } = useGroup();

    const goBack = () => navigate(-1);
    useStickyGroups(".layout__sticky", isMobile);

    const valueDiscipline = useInputValue("discipline");
    const valueDate = useInputValue("date");
    const valueLesson = useInputValue("lesson");

    const [subgroups, setSubgroups] = useState([]);
    const [grades, setGrades] = useState({});
    const gradesRef = useRef({}); // 🔹 useRef вместо state для актуальных оценок

    const disciplineSuggestions = (disciplines || []).map(d => d.name);

    useEffect(() => {
        if (!currentGroup) return;
        if (disciplines?.length) return;

        alert("Сначала добавьте хотя бы одну дисциплину");
        navigate(`/group/${groupId}/group/disciplines`, { replace: true });
    }, [currentGroup, disciplines, groupId, navigate]);

    // 🔹 загрузка подгрупп
    useEffect(() => {
        const loadSubgroups = async () => {
            if (!currentGroup?.group_uid) return;

            try {
                const localData = await DatabaseManager.get("data", currentGroup.group_uid);
                setSubgroups(localData?.subgroups || []);
            } catch (e) {
                console.warn("Failed to load subgroups:", e);
            }
        };

        loadSubgroups();
    }, [currentGroup]);

    // 🔹 установка / удаление оценки
    const setStudentGrade = (student_uid, gradeKey) => {
        const gradeNum = gradeKey ? parseInt(gradeKey, 10) : null;

        // обновляем визуальный state для рендера
        setGrades(prev => {
            const next = { ...prev };
            if (!gradeNum) delete next[student_uid];
            else next[student_uid] = gradeNum;
            return next;
        });

        // обновляем реф (актуальный объект оценок)
        if (!gradeNum) {
            delete gradesRef.current[student_uid];
        } else {
            gradesRef.current[student_uid] = {
                student_uid,
                grade_type: gradeNum,
                grade_value: gradeNum  // теперь grade_value точно число
            };
        }
    };

    // 🔹 сохранить оценки
    const handleSaveGrades = async () => {
        if (!currentGroup?.group_uid) return;

        const discipline = DisciplineServiceInstance.findInGroup(
            valueDiscipline,
            disciplines || []
        );

        if (!discipline) {
            alert("Дисциплина не найдена");
            return;
        }

        // предположим, что valueDate = "11.10.2026"
        const [day, month, year] = valueDate.split(".");
        const formattedDate = `${year}-${month}-${day}`; // "2026-10-11"

        const discipline_uid = discipline.discipline_uid || discipline.uid || discipline.id;
        const gradesArray = Object.values(gradesRef.current);
        console.log(currentGroup.group_uid,
            discipline_uid,
            formattedDate,
            gradesArray)

        const response = await GradesServiceInstance.newGrades(
            currentGroup.group_uid,
            discipline_uid,
            formattedDate,
            gradesArray
        );

        if (!response?.success) {
            alert("Не удалось сохранить отметки");
            return;
        }

        upsertGrades(
            gradesArray.map((grade) => ({
                student_uid: grade.student_uid,
                group_uid: currentGroup.group_uid,
                discipline_uid,
                grade_value: grade.grade_value,
                grade_type: grade.grade_type,
                date: formattedDate,
            }))
        );

        // очистка после отправки
        gradesRef.current = {};
        setGrades({});
    };

    return (
        <ContentView
            orientation="vertical"
            isPage
            handleBack={goBack}
            title="Отметки"
            toolsBar={
                Object.keys(gradesRef.current).length > 0 && (
                    <ButtonMicroPrefab onClick={handleSaveGrades}>
                        Сохранить
                    </ButtonMicroPrefab>
                )
            }
        >

            {isMobile && (
                <>
                    <Pages pagedView={pagedView}>
                        <Layout orientation="vertical" space_between>
                            <CardView scroll as="section">
                                <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301" />
                            </CardView>

                            <Layout orientation="vertical" className="no-content-view floatBottom" gap="20px">
                                <SectionInputCountPrefab
                                    id="discipline"
                                    placeholder="Дисциплина"
                                    suggestions={disciplineSuggestions}
                                />
                                <SectionInputCountPrefab id="date" placeholder="день.месяц.год" />
                                <SectionInputCountPrefab id="lesson" placeholder="Лекция" />
                            </Layout>
                        </Layout>

                        <Layout orientation="vertical" space_between>
                            <CardView scroll as="section" className="layout__sticky">
                                <StudentGroupsView
                                    students={ModeratorStudentsData}
                                    subgroups={subgroups}
                                    isDesktop={false}
                                    grades={grades}
                                    setStudentGrade={setStudentGrade}
                                />
                            </CardView>

                            <Layout orientation="vertical" className="no-content-view floatBottom" gap="20px">
                                <GradesKeyboard />
                            </Layout>
                        </Layout>
                    </Pages>

                    <Dots pagedView={pagedView} />
                </>
            )}

            {isDesktop && (
                <Layout orientation="vertical" className="no-content-view" gap="60px">
                    <Layout orientation="vertical" className="no-content-view" gap="20px">
                        <SectionInputCountPrefab
                            id="discipline"
                            placeholder="Дисциплина"
                            suggestions={disciplineSuggestions}
                        />
                        <SectionInputCountPrefab id="date" placeholder="день.месяц.год" />
                        <SectionInputCountPrefab id="lesson" placeholder="Лекция" />

                        <CardView>
                            <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301" />
                        </CardView>
                    </Layout>

                    <Divider />

                    <Layout orientation="vertical" className="no-content-view prefab__section_count">
                        <CardView orientation="vertical">
                            <StudentGroupsView
                                students={ModeratorStudentsData}
                                subgroups={subgroups}
                                isDesktop={true}
                                grades={grades}
                                setStudentGrade={setStudentGrade}
                            />
                        </CardView>
                    </Layout>
                </Layout>
            )}

        </ContentView>
    );
};

export default NewGradesPage;
