import { CardFlip } from "../../ui/card/cardFlip";
import { CardView } from "../../ui/CardViewer/cardView";
import "./grades.scss"
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Button } from "../../ui/button/button";
import { useState, useEffect, useMemo, useCallback } from "react";
import { SectionInputCountPrefab } from "../../ui/Prefabs/prefab.section";
import { CardFlipGradePrefab } from "../../ui/Prefabs/prefab.cards";

// Функции для работы с датами
const getCurrentWeekDates = () => {
    const today = new Date();
    const day = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));

    const dates = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
};

const formatDateForSearch = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const todayStr = today.toISOString().split('T')[0];
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const weekDayShort = date.toLocaleDateString('ru-RU', { weekday: 'short' });
    const weekDayFull = date.toLocaleDateString('ru-RU', { weekday: 'long' });
    const dayNumber = date.getDate();
    const monthLong = date.toLocaleDateString('ru-RU', { month: 'long' });
    const monthShort = date.toLocaleDateString('ru-RU', { month: 'short' });
    const monthNumber = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    const searchVariants = [
        weekDayShort,
        weekDayFull,
        `${dayNumber}`,
        `${dayNumber}.${monthNumber}`,
        `${dayNumber}.${monthNumber}.${year}`,
        `${dayNumber} ${monthShort}`,
        `${dayNumber} ${monthLong}`,
        `${dayNumber} ${monthLong} ${year}`,
        'сегодня',
        'вчера'
    ];

    let display;
    if (dateString === todayStr) {
        display = 'Сегодня';
    } else if (dateString === yesterdayStr) {
        display = 'Вчера';
    } else {
        display = `${weekDayShort}, ${dayNumber} ${monthLong}`;
    }

    return {
        display,
        search: searchVariants,
        isoDate: dateString
    };
};

// Тестовые данные
const currentWeekDates = getCurrentWeekDates();
const mockGradesData = [
    { id: 1, grade: "5", subject: "Математика", tip: "Алгебра", date: currentWeekDates[0], type: "lecture" },
    { id: 2, grade: "4", subject: "Физика", tip: "Механика", date: currentWeekDates[0], type: "practice" },
    { id: 3, grade: "5", subject: "Информатика", tip: "Программирование", date: currentWeekDates[1], type: "lab" },
    { id: 4, grade: "2", subject: "Химия", tip: "Органическая химия", date: currentWeekDates[1], type: "seminar" },
    { id: 5, grade: "3", subject: "Биология", tip: "Генетика", date: currentWeekDates[2], type: "lecture" },
    { id: 6, grade: "4", subject: "Математика", tip: "Геометрия", date: currentWeekDates[2], type: "practice" },
    { id: 7, grade: "5", subject: "Литература", tip: "Русская классика", date: currentWeekDates[3], type: "seminar" },
    { id: 8, grade: "4", subject: "Физика", tip: "Электричество", date: currentWeekDates[3], type: "lab" },
    { id: 9, grade: "5", subject: "Английский", tip: "Грамматика", date: currentWeekDates[4], type: "practice" },
    { id: 10, grade: "", subject: "История", tip: "XX век", date: currentWeekDates[4], type: "lecture" },
    { id: 11, grade: "3", subject: "Химия", tip: "Неорганическая", date: currentWeekDates[5], type: "practice" },
    { id: 12, grade: "4", subject: "Физкультура", tip: "Баскетбол", date: currentWeekDates[5], type: "practice" },
    { id: 13, grade: "5", subject: "Информатика", tip: "Базы данных", date: currentWeekDates[6], type: "lab" },
    { id: 14, grade: "4", subject: "Математика", tip: "Матан", date: currentWeekDates[6], type: "lecture" },
];

const Grades = ({onFocusOpen, onFocusClose, isFocus}) => {
    const [allGrades] = useState(mockGradesData);
    const [filteredGrades, setFilteredGrades] = useState(allGrades);
    const [currentFilter, setCurrentFilter] = useState("");
    const [searchInfo, setSearchInfo] = useState("Все оценки");

    // Карта дат для поиска
    const dateSearchMap = useMemo(() => {
        const map = new Map();
        
        allGrades.forEach(grade => {
            if (!map.has(grade.date)) {
                map.set(grade.date, formatDateForSearch(grade.date));
            }
        });
        
        return map;
    }, [allGrades]);

    // Фильтрация оценок
    const filterGrades = useCallback((filterValue) => {
        if (!filterValue.trim()) {
            setFilteredGrades(allGrades);
            setSearchInfo("Все оценки");
            return;
        }

        const lowerFilter = filterValue.toLowerCase().trim();
        let filtered = [];
        let info = "";

        const typeMap = {
            'лекция': 'lecture',
            'лек': 'lecture',
            'практика': 'practice',
            'прак': 'practice',
            'лабораторная': 'lab',
            'лаба': 'lab', 
            'семинар': 'seminar',
            'сем': 'seminar',
            'самостоятельная работа': 'project',
            'самостоятельная': 'project',
            'проект': 'project'
        };

        // Специальные случаи
        if (lowerFilter === "сегодня" || lowerFilter === "today") {
            const today = new Date().toISOString().split('T')[0];
            filtered = allGrades.filter(item => item.date === today);
            info = `Оценки за сегодня`;
        } else if (lowerFilter === "вчера" || lowerFilter === "yesterday") {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            filtered = allGrades.filter(item => item.date === yesterdayStr);
            info = `Оценки за вчера`;
        } else {
            // Поиск по дате
            let matchedDate = null;
            
            for (const [isoDate, dateInfo] of dateSearchMap) {
                if (dateInfo.search.some(searchTerm => 
                    searchTerm.toLowerCase().includes(lowerFilter)
                )) {
                    matchedDate = isoDate;
                    break;
                }
            }
            
            if (matchedDate) {
                filtered = allGrades.filter(item => item.date === matchedDate);
                info = `Дата: ${formatDateForSearch(matchedDate).display}`;
            } else {
                // Поиск по предмету
                const matchedSubjects = [...new Set(
                    allGrades
                        .filter(item => item.subject.toLowerCase().includes(lowerFilter))
                        .map(item => item.subject)
                )];
                
                if (matchedSubjects.length > 0) {
                    filtered = allGrades.filter(item => 
                        matchedSubjects.includes(item.subject)
                    );
                    info = `Предмет: ${matchedSubjects.join(', ')}`;
                } else {
                    // Поиск по типу занятия
                    const matchedTypeKey = Object.keys(typeMap).find(type => 
                        lowerFilter.includes(type)
                    );
                    
                    if (matchedTypeKey) {
                        const matchedType = typeMap[matchedTypeKey];
                        filtered = allGrades.filter(item => item.type === matchedType);
                        info = `Тип: ${matchedTypeKey}`;
                    } else if (/[1-5]/.test(filterValue)) {
                        // Поиск по оценке
                        filtered = allGrades.filter(item => item.grade === filterValue);
                        info = `Оценка: ${filterValue}`;
                    } else {
                        filtered = [];
                        info = "Ничего не найдено";
                    }
                }
            }
        }
        
        setFilteredGrades(filtered);
        setSearchInfo(info);
    }, [allGrades, dateSearchMap]);

    // Генерация подсказок
    const suggestions = useMemo(() => {
        const allSubjects = [...new Set(allGrades.map(item => item.subject))];
        
        const allTypes = [...new Set(allGrades.map(item => {
            const typeMap = {
                'lecture': 'Лекция',
                'practice': 'Практика', 
                'lab': 'Лабораторная',
                'seminar': 'Семинар',
                'project': 'Самостоятельная работа'
            };
            return typeMap[item.type] || item.type;
        }))];

        if (currentFilter.trim()) {
            const allSearchVariants = [];
            
            for (const [, dateInfo] of dateSearchMap) {
                allSearchVariants.push(...dateInfo.search);
            }
            
            const allOptions = [
                ...allSearchVariants,
                ...allSubjects,
                ...allTypes
            ];
            
            const lowerFilter = currentFilter.toLowerCase();
            const filtered = allOptions.filter(option => 
                option.toLowerCase().includes(lowerFilter)
            );
            
            return [...new Set(filtered)];
        } else {
            const today = new Date().toISOString().split('T')[0];
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            
            const basicDates = [];
            if (dateSearchMap.has(today)) basicDates.push('Сегодня');
            if (dateSearchMap.has(yesterdayStr)) basicDates.push('Вчера');
            
            const datesWithGrades = [...dateSearchMap.keys()]
                .filter(date => date !== today && date !== yesterdayStr)
                .sort((a, b) => new Date(b) - new Date(a))
                .slice(0, 3);
            
            const recentDates = datesWithGrades.map(date => 
                formatDateForSearch(date).display
            );
            
            const topSubjects = allSubjects.slice(0, 3);
            const randomTypes = [...allTypes].sort(() => Math.random() - 0.5).slice(0, 2);
            
            const limitedSuggestions = [
                ...basicDates,
                ...recentDates,
                ...topSubjects,
                ...randomTypes
            ].slice(0, 10);
            
            return limitedSuggestions;
        }
    }, [currentFilter, dateSearchMap, allGrades]);

    // Применение фильтра при изменении currentFilter
    useEffect(() => {
        filterGrades(currentFilter);
    }, [currentFilter, filterGrades]);

    const handleInputChange = useCallback((e) => {
        setCurrentFilter(e.target.value);
    }, []);

    const handleSuggestionSelect = useCallback((e) => {
        setCurrentFilter(e.target.value);
    }, []);

    return (
        <Layout orientation="vertical" className="no-content-view prefab__section_count" as="section">
            <Layout>
                <SectionInputCountPrefab
                    id="grades-filter"
                    value={currentFilter}
                    onChange={handleInputChange}
                    onSuggestionSelect={handleSuggestionSelect}
                    suggestions={suggestions}
                    placeholder="Отметки"
                    scroll={false}
                    className="prefab__suggestion_input_placeholder"
                    count = {filteredGrades.length}
                    onClick={onFocusOpen}
                />
            </Layout>
            
            <CardView 
                scroll={true} 
                orientation="horizontal"
            >
                {filteredGrades.map(grade => (
                    <CardFlipGradePrefab
                        key={grade.id}
                        grade={grade.grade}
                        date={formatDateForSearch(grade.date).display}
                        subject={grade.subject}
                        lessonType={grade.tip}
                        attendance="80"
                        averageScore="4.2"
                    />
                ))}
                
                {currentFilter.trim() && filteredGrades.length === 0 && (
                    <Layout orientation="vertical" alignItems="center" gap="10px" padding="20px">
                        <Text variant="body" dimmed>Нет оценок по запросу "{currentFilter}"</Text>
                        <Button 
                            variant="ghost" 
                            onClick={() => setCurrentFilter("")}
                        >
                            Показать все оценки
                        </Button>
                    </Layout>
                )}
            </CardView>
        </Layout>
    );
}

export default Grades;