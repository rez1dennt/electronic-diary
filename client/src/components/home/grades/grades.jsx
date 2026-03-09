// components/home/grades/grades.jsx
import { CardView } from "../../ui/CardViewer/cardView";
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Button } from "../../ui/button/button";
import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { SectionInputCountPrefab } from "../../ui/Prefabs/prefab.section";
import { CardFlipGradePrefab, CardStandartPrefab } from "../../ui/Prefabs/prefab.cards";
import { useGroup } from "../../../context/GroupContext.jsx";
import "./grades.scss";

// =============================
// 🔹 Вспомогательная функция для умной конвертации фильтра в ISO дату
// =============================
const WEEK_DAYS = {
    "пн": 1, "понедельник": 1,
    "вт": 2, "вторник": 2,
    "ср": 3, "среда": 3,
    "чт": 4, "четверг": 4,
    "пт": 5, "пятница": 5,
    "сб": 6, "суббота": 6,
    "вс": 0, "воскресенье": 0,
};

const MONTHS = {
    "января": 0, "янв": 0,
    "февраля": 1, "фев": 1,
    "марта": 2, "мар": 2,
    "апреля": 3, "апр": 3,
    "мая": 4,
    "июня": 5, "июн": 5,
    "июля": 6, "июл": 6,
    "августа": 7, "авг": 7,
    "сентября": 8, "сен": 8,
    "октября": 9, "окт": 9,
    "ноября": 10, "ноя": 10,
    "декабря": 11, "дек": 11,
};

const parseFilterToDate = (input) => {
    if (!input) return null;
    const today = new Date();
    const lower = input.toLowerCase().trim();

    if (lower === "сегодня") return today.toISOString().split("T")[0];
    if (lower === "вчера") {
        const d = new Date(today); d.setDate(d.getDate() - 1);
        return d.toISOString().split("T")[0];
    }
    if (lower === "позавчера") {
        const d = new Date(today); d.setDate(d.getDate() - 2);
        return d.toISOString().split("T")[0];
    }

    if (WEEK_DAYS[lower] !== undefined) {
        const target = WEEK_DAYS[lower];
        const d = new Date(today);
        while (d.getDay() !== target) d.setDate(d.getDate() - 1);
        return d.toISOString().split("T")[0];
    }

    const match = lower.match(/(\d{1,2})\s*(\D+)/);
    if (match) {
        const day = parseInt(match[1], 10);
        const monthName = match[2].trim();
        const month = MONTHS[monthName];
        if (month !== undefined) {
            const d = new Date(today.getFullYear(), month, day);
            return d.toISOString().split("T")[0];
        }
    }

    return null;
};

// =============================
// 🔹 Форматирование даты для отображения
// =============================
const formatDateDisplay = (dateString) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const todayStr = today.toISOString().split("T")[0];
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    const dayNumber = date.getDate();
    const monthLong = date.toLocaleDateString("ru-RU", { month: "long" });
    const weekDayShort = date.toLocaleDateString("ru-RU", { weekday: "short" });

    if (dateString === todayStr) return "Сегодня";
    if (dateString === yesterdayStr) return "Вчера";
    return `${weekDayShort}, ${dayNumber} ${monthLong}`;
};

// =============================
// 🔹 Компонент Grades
// =============================
const Grades = ({ onFocusOpen }) => {
    const group = useGroup();

    if (!group.currentGroup) {
        return <div>Загрузка оценок...</div>;
    }

    const { grades, loadGrades, disciplines } = group;

    const [currentFilter, setCurrentFilter] = useState("Сегодня");
    const [appliedFilter, setAppliedFilter] = useState("Сегодня");
    const [filteredGrades, setFilteredGrades] = useState([]);
    const [requestedDates, setRequestedDates] = useState(new Set());

    // 🔹 Флаг, чтобы loadGrades вызывался только один раз
    const firstGradesLoad = useRef(false);

    // 🔹 Первичная загрузка оценок
    useEffect(() => {
        if (!group.currentGroup) return; // ждём, пока currentGroup загрузится
        if (firstGradesLoad.current) return; // уже загружали

        firstGradesLoad.current = true;
        loadGrades();
    }, [loadGrades]);

    // 🔹 Применение фильтра (Enter)
    const handleFilterApply = useCallback(() => {
        setAppliedFilter(currentFilter.trim());
    }, [currentFilter]);

    const handleFilterChange = useCallback((e) => {
        const nextValue = e.target.value;
        setCurrentFilter(nextValue);

        if (e.source === "store") {
            setAppliedFilter(nextValue.trim());
        }
    }, []);

    // 🔹 Загрузка через loadGrades при применении фильтра (только один раз)
    useEffect(() => {
        if (!appliedFilter) return;

        const dateFromFilter = parseFilterToDate(appliedFilter);
        const lowerFilter = appliedFilter.toLowerCase();

        if (dateFromFilter) {
            const hasDate = grades.filter(Boolean).some(g => g?.date?.split("T")[0] === dateFromFilter);
            if (!hasDate && !requestedDates.has(dateFromFilter)) {
                loadGrades({ date: dateFromFilter });
                setRequestedDates(prev => new Set(prev).add(dateFromFilter));
            }
        } else {
            const discipline = disciplines.find(d => d.name.toLowerCase().includes(lowerFilter));
            if (discipline) {
                const hasDiscipline = grades.filter(Boolean).some(g => g?.discipline_uid === discipline.discipline_uid);
                const alreadyRequested = requestedDates.has(discipline.discipline_uid);
                if (!hasDiscipline && !alreadyRequested) {
                    loadGrades({ discipline_uid: discipline.discipline_uid });
                    setRequestedDates(prev => new Set(prev).add(discipline.discipline_uid));
                }
            } else {
                setFilteredGrades([]);
            }
        }
    }, [appliedFilter, disciplines, grades, loadGrades, requestedDates]);

    // 🔹 Локальная фильтрация после загрузки
    useEffect(() => {
        const dateFromFilter = parseFilterToDate(appliedFilter);
        const lowerFilter = appliedFilter.toLowerCase();

        const filtered = grades.filter(Boolean).filter(g => {
            const disciplineName = disciplines.find(d => d.discipline_uid === g.discipline_uid)?.name || "";
            const matchDate = dateFromFilter ? g?.date?.split("T")[0] === dateFromFilter : false;
            const matchDiscipline = disciplineName.toLowerCase().includes(lowerFilter);
            return matchDate || matchDiscipline;
        });

        setFilteredGrades(filtered);
    }, [grades, disciplines, appliedFilter]);

    // 🔹 Подсказки
    const suggestions = useMemo(() => {
        const disciplineNames = disciplines.map(d => d.name);
        const dateVariants = [...new Set(
            grades
                .filter(g => g?.date)
                .map(g => formatDateDisplay(g.date))
                .filter(Boolean)
        )];
        return [...dateVariants, ...disciplineNames].slice(0, 10);
    }, [grades, disciplines]);

    return (
        <Layout orientation="vertical" className="no-content-view prefab__section_count" as="section">
            <Layout>
                <SectionInputCountPrefab
                    id="grades-filter"
                    placeholder={currentFilter}
                    suggestions={suggestions}
                    scroll={false}
                    className="prefab__suggestion_input_placeholder"
                    count={filteredGrades.length}
                    onClick={onFocusOpen}
                    onChange={handleFilterChange}
                    onKeyDown={(e) => { if (e.key === "Enter") handleFilterApply(); }}
                />
            </Layout>

            <CardView scroll={true} orientation="horizontal">
                {filteredGrades.map((grade) => {
                    const disciplineName = disciplines.find(d => d.discipline_uid === grade.discipline_uid)?.name || "";
                    return (
                        <CardFlipGradePrefab
                            key={`${grade.student_uid}_${grade.discipline_uid}_${grade.date}`}
                            grade={grade.grade_value?.toString() || ""}
                            date={formatDateDisplay(grade.date)}
                            subject={disciplineName}
                            lessonType={grade.tip || ""}
                            attendance="80"
                            averageScore="4.2"
                        />
                    );
                })}

                {appliedFilter && filteredGrades.length === 0 && (
                        <CardStandartPrefab
                            key="noneGrades"
                            title="Не найдено"
                            tip={appliedFilter}
                        />
                )}
            </CardView>
        </Layout>
    );
};

export default Grades;
