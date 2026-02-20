import { useState, useEffect } from "react";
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
import { useNavigate } from "react-router-dom";
import { useGroup } from "../context/GroupContext.jsx";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager.jsx";
import { useContextMenu } from "../hook/useContextMenu";
import { GRADE_MAP } from "../config/gradeMap.jsx";

import "./PagesStyles.scss";


// =====================================================
// 🎯 StudentCard
// =====================================================
const StudentCard = ({ student, grade, setStudentGrade, isDesktop }) => {
    const { openContextMenu } = useContextMenu();

    const handleContextMenu = (e) => {
        e.preventDefault();

        openContextMenu(e.clientX, e.clientY, [
            { label: "Очистить", onClick: () => setStudentGrade(student.student_uid, "null") },
            { label: "Копировать", onClick: () => setStudentGrade(student.student_uid, "null") },

            { type: "divider" },

            { label: "Отлично", onClick: () => setStudentGrade(student.student_uid, "5") },
            { label: "Хорошо", onClick: () => setStudentGrade(student.student_uid, "4") },
            { label: "Тройка", onClick: () => setStudentGrade(student.student_uid, "3") },
            { label: "Плохо", onClick: () => setStudentGrade(student.student_uid, "2") },

            { type: "divider" },

            { label: "Зачёт", onClick: () => setStudentGrade(student.student_uid, "з") },
            { label: "Незачёт", onClick: () => setStudentGrade(student.student_uid, "нз") },

            // { type: "divider" },

            // { label: "Отсутствует", onClick: () => setStudentGrade(student.student_uid, "у") },
            // { label: "Болеет", onClick: () => setStudentGrade(student.student_uid, "б") },
            // { label: "Не был", onClick: () => setStudentGrade(student.student_uid, "н") },
        ]);
    };

    const gradeData = GRADE_MAP[grade] || GRADE_MAP["null"];

    return (
        <CardStandartPrefab
            key={grade} // 👈 важно для обновления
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
                    <MetaText className="sticky__scroll">{group.name}</MetaText>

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

    const [valueDiscipline, setValueDiscipline] = useState("");
    const [valueDate, setValueDate] = useState("");
    const [valueLesson, setValueLesson] = useState("");
    const [valueStudent, setValueStudent] = useState("");

    const [subgroups, setSubgroups] = useState([]);
    const [grades, setGrades] = useState({});

    const pagedView = usePagedView(2);
    const navigate = useNavigate();
    const { ModeratorStudentsData, currentGroup } = useGroup();

    const goBack = () => navigate(-1);

    useStickyGroups(".layout__sticky", isMobile);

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
    const setStudentGrade = (studentUid, gradeKey) => {
        setGrades(prev => {
            const next = { ...prev };

            if (!gradeKey) {
                delete next[studentUid];
            } else {
                next[studentUid] = gradeKey;
            }

            return next;
        });
    };

    return (
        <ContentView orientation="vertical" isPage handleBack={goBack} title="Отметки">

            {/* ================= MOBILE ================= */}
            {isMobile && (
                <>
                    <Pages pagedView={pagedView}>

                        {/* PAGE 1 */}
                        <Layout orientation="vertical" space_between>
                            <CardView scroll as="section">
                                <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301" />
                                <CardTallPrefab title="Физика" state="11:30 — 12:50" tip="2 корпус, 210" />
                            </CardView>

                            <Layout orientation="vertical" className="no-content-view floatBottom" gap="20px">
                                <SectionInputCountPrefab id="discipline" placeholder="Дисциплина" value={valueDiscipline} onChange={(e) => setValueDiscipline(e.target.value)} />
                                <SectionInputCountPrefab id="date" placeholder="день.месяц.год" value={valueDate} onChange={(e) => setValueDate(e.target.value)} />
                                <SectionInputCountPrefab id="lesson" placeholder="Лекция" value={valueLesson} onChange={(e) => setValueLesson(e.target.value)} />
                            </Layout>
                        </Layout>

                        {/* PAGE 2 */}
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
                                <SectionInputCountPrefab id="student" placeholder="поиск студента" value={valueStudent} onChange={(e) => setValueStudent(e.target.value)} />
                                <GradesKeyboard />
                            </Layout>
                        </Layout>
                    </Pages>

                    <Dots pagedView={pagedView} />
                </>
            )}

            {/* ================= DESKTOP ================= */}
            {isDesktop && (
                <Layout orientation="vertical" className="no-content-view" gap="60px">
                    <Layout orientation="vertical" className="no-content-view" gap="20px">
                        <SectionInputCountPrefab id="discipline" placeholder="Дисциплина" value={valueDiscipline} onChange={(e) => setValueDiscipline(e.target.value)} />
                        <SectionInputCountPrefab id="date" placeholder="день.месяц.год" value={valueDate} onChange={(e) => setValueDate(e.target.value)} />
                        <SectionInputCountPrefab id="lesson" placeholder="Лекция" value={valueLesson} onChange={(e) => setValueLesson(e.target.value)} />

                        <CardView>
                            <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301" />
                            <CardTallPrefab title="Физика" state="11:30 — 12:50" tip="2 корпус, 210" />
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
