import { CardGrade } from "../../ui/card/card";
import { CardView } from "../../ui/cardView/cardView";
import "./grades.scss"
import { ContentView } from "../../ui/ContentView/ContentView";
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";
import { InputSuggestionsProvider } from "../../ui/InputConnected/InputConnectedContext";
import { ConnectableInput } from "../../ui/InputConnected/InputConnected";
import { SuggestionsContainer } from "../../ui/InputConnected/SuggestionsContainer";
import { Button } from "../../ui/button/button";
import { useState, useEffect, useMemo } from "react";

// Функции для работы с датами
const getCurrentWeekDates = () => {
    const today = new Date();
    const day = today.getDay(); // 0: вс, 1: пн, ..., 6: сб

    // Рассчитываем понедельник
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

const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const todayStr = today.toISOString().split('T')[0];
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (dateString === todayStr) return 'Сегодня';
    if (dateString === yesterdayStr) return 'Вчера';
    
    return date.toLocaleDateString('ru-RU', {
        weekday: 'short',
        day: 'numeric',
        month: 'long'
    });
};

// Улучшенный формат для поиска и подсказок
const formatDateForSearch = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const todayStr = today.toISOString().split('T')[0];
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const weekDayShort = date.toLocaleDateString('ru-RU', { weekday: 'short' }); // "пт"
    const weekDayFull = date.toLocaleDateString('ru-RU', { weekday: 'long' });   // "пятница"
    const dayNumber = date.getDate();
    const monthLong = date.toLocaleDateString('ru-RU', { month: 'long' });
    const monthShort = date.toLocaleDateString('ru-RU', { month: 'short' });
    const monthNumber = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    // Все варианты для поиска — всегда!
    const searchVariants = [
        // Дни недели
        weekDayShort,
        weekDayFull,

        // Даты
        `${dayNumber}`,
        `${dayNumber}.${monthNumber}`,
        `${dayNumber}.${monthNumber}.${year}`,
        `${dayNumber} ${monthShort}`,
        `${dayNumber} ${monthLong}`,
        `${dayNumber} ${monthLong} ${year}`,

        // Альтернативы
        `${dayNumber}/${monthNumber}`,
        `${monthNumber}.${dayNumber}`,

        // Специальные псевдонимы
        'сегодня', 'today',
        'вчера', 'yesterday'
    ];

    // Но display может быть "Сегодня" или "Вчера"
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
    // Понедельник
    { id: 1, grade: "5", subject: "Математика", tip: "Алгебра", date: currentWeekDates[0], type: "lecture" },
    { id: 2, grade: "4", subject: "Физика", tip: "Механика", date: currentWeekDates[0], type: "practice" },
    
    // Вторник
    { id: 3, grade: "5", subject: "Информатика", tip: "Программирование", date: currentWeekDates[1], type: "lab" },
    { id: 4, grade: "", subject: "Химия", tip: "Органическая химия", date: currentWeekDates[1], type: "seminar" },
    
    // Среда
    { id: 5, grade: "3", subject: "Биология", tip: "Генетика", date: currentWeekDates[2], type: "lecture" },
    { id: 6, grade: "4", subject: "Математика", tip: "Геометрия", date: currentWeekDates[2], type: "practice" },
    
    // Четверг
    { id: 7, grade: "5", subject: "Литература", tip: "Русская классика", date: currentWeekDates[3], type: "seminar" },
    { id: 8, grade: "4", subject: "Физика", tip: "Электричество", date: currentWeekDates[3], type: "lab" },
    
    // Пятница
    { id: 9, grade: "5", subject: "Английский", tip: "Грамматика", date: currentWeekDates[4], type: "practice" },
    { id: 10, grade: "", subject: "История", tip: "XX век", date: currentWeekDates[4], type: "lecture" },
    
    // Суббота
    { id: 11, grade: "3", subject: "Химия", tip: "Неорганическая", date: currentWeekDates[5], type: "practice" },
    { id: 12, grade: "4", subject: "Физкультура", tip: "Баскетбол", date: currentWeekDates[5], type: "practice" },
    
    // Воскресенье
    { id: 13, grade: "5", subject: "Информатика", tip: "Базы данных", date: currentWeekDates[6], type: "lab" },
    { id: 14, grade: "4", subject: "Математика", tip: "Матан", date: currentWeekDates[6], type: "lecture" },
];

// Улучшенный компонент для поиска с умными подсказками
const SmartSearchInput = ({ 
    id, 
    value, 
    onChange, 
    onSuggestionSelect, 
    suggestions,
    variant = "body",
    ...props 
}) => {
    const [localValue, setLocalValue] = useState(value);

    const handleChange = (e) => {
        const newValue = e.target.value;
        setLocalValue(newValue);
        onChange(e);
    };

    const handleSuggestionSelect = (selectedValue) => {
        setLocalValue(selectedValue);
        onSuggestionSelect(selectedValue);
    };

    return (
        <div style={{ position: 'relative', width: '100%' }}>
            <ConnectableInput
                id={id}
                value={localValue}
                onChange={handleChange}
                onSuggestionSelect={handleSuggestionSelect}
                suggestions={suggestions}
                variant={variant}
                {...props}
            />
        </div>
    );
};

const Grades = ({ isFullscreen = false, onClose }) => {
    const [allGrades] = useState(mockGradesData);
    const [filteredGrades, setFilteredGrades] = useState([]);
    const [currentFilter, setCurrentFilter] = useState("");
    const [searchInfo, setSearchInfo] = useState("");

    // Создаем карту для быстрого поиска по датам
    const dateSearchMap = useMemo(() => {
        const map = new Map();
        
        allGrades.forEach(grade => {
            const dateInfo = formatDateForSearch(grade.date);
            if (!map.has(grade.date)) {
                map.set(grade.date, dateInfo);
            }
        });
        
        return map;
    }, [allGrades]);

    // Улучшенная генерация подсказок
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

        // Если есть текст в поиске - показываем ВСЕ варианты для фильтрации
        if (currentFilter.trim()) {
            const allSearchVariants = [];
            
            // Добавляем все варианты поиска для дат
            for (const [isoDate, dateInfo] of dateSearchMap.entries()) {
                allSearchVariants.push(...dateInfo.search);
            }
            
            // Добавляем предметы и типы работ
            const allOptions = [
                ...allSearchVariants,
                ...allSubjects,
                ...allTypes
            ];
            
            // Фильтруем по текущему запросу
            const lowerFilter = currentFilter.toLowerCase();
            const filtered = allOptions.filter(option => 
                option.toLowerCase().includes(lowerFilter)
            );
            
            // Убираем дубликаты и возвращаем
            return [...new Set(filtered)];
        } else {
            // ЕСЛИ ПОИСК ПУСТОЙ - показываем ограниченный набор подсказок
            
            // 1. Сегодня и Вчера
            const today = new Date().toISOString().split('T')[0];
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            
            const basicDates = [];
            if (dateSearchMap.has(today)) basicDates.push('Сегодня');
            if (dateSearchMap.has(yesterdayStr)) basicDates.push('Вчера');
            
            // 2. 3 ближайшие даты с оценками (кроме сегодня/вчера)
            const datesWithGrades = [...dateSearchMap.keys()].filter(date => 
                date !== today && date !== yesterdayStr
            ).sort((a, b) => new Date(b) - new Date(a)).slice(0, 3);
            
            const recentDates = datesWithGrades.map(date => formatDateForSearch(date).display);
            
            // 3. Первые 3 предмета
            const topSubjects = allSubjects.slice(0, 3);
            
            // 4. 2 случайных типа работ
            const randomTypes = [...allTypes].sort(() => Math.random() - 0.5).slice(0, 2);
            
            // Объединяем все (максимум 10 подсказок)
            const limitedSuggestions = [
                ...basicDates,
                ...recentDates, 
                ...topSubjects,
                ...randomTypes
            ].slice(0, 10);
            
            return limitedSuggestions;
        }
    }, [allGrades, dateSearchMap, currentFilter]);

    // Улучшенная функция фильтрации
    const filterGrades = (filterValue) => {
        console.log('Фильтруем по:', filterValue);
        
        // ЕСЛИ ПУСТО - ПОКАЗЫВАЕМ ВСЕ ОЦЕНКИ
        if (!filterValue.trim()) {
            setFilteredGrades(allGrades);
            setSearchInfo("Все оценки");
            return;
        }

        const lowerFilter = filterValue.toLowerCase().trim();
        let filtered = [];
        let info = "";

        // Карта для поиска по типам работ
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

        // 1. Проверяем специальные случаи (сегодня/вчера)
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
        } 
        // 2. Проверяем поиск по дате (самый приоритетный после сегодня/вчера)
        else {
            let matchedDate = null;
            
            // Ищем в карте дат
            for (const [isoDate, dateInfo] of dateSearchMap.entries()) {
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
                // 3. Проверяем предметы
                const matchedSubjects = allGrades.filter(item => 
                    item.subject.toLowerCase().includes(lowerFilter)
                ).map(item => item.subject);
                
                const uniqueSubjects = [...new Set(matchedSubjects)];
                
                if (uniqueSubjects.length > 0) {
                    filtered = allGrades.filter(item => 
                        uniqueSubjects.includes(item.subject)
                    );
                    info = `Предмет: ${uniqueSubjects.join(', ')}`;
                } else {
                    // 4. Проверяем типы работ
                    const matchedTypeKey = Object.keys(typeMap).find(type => 
                        lowerFilter.includes(type)
                    );
                    
                    if (matchedTypeKey) {
                        const matchedType = typeMap[matchedTypeKey];
                        filtered = allGrades.filter(item => item.type === matchedType);
                        info = `Тип: ${matchedTypeKey}`;
                    } else {
                        // 5. Поиск по оценке
                        if (/[1-5]/.test(filterValue)) {
                            filtered = allGrades.filter(item => item.grade === filterValue);
                            info = `Оценка: ${filterValue}`;
                        } else {
                            // 6. НИЧЕГО НЕ НАЙДЕНО
                            filtered = [];
                            info = "Не найдено";
                        }
                    }
                }
            }
        }
        
        console.log('Найдено оценок:', filtered.length);
        console.log('Критерий поиска:', info);
        setFilteredGrades(filtered);
        setSearchInfo(info);
    };

    useEffect(() => {
        filterGrades(currentFilter);
    }, [currentFilter, allGrades]);

    const handleInputChange = (e) => {
        const value = e.target.value;
        setCurrentFilter(value);
    };

    const handleSuggestionSelect = (selectedValue) => {
        console.log('Выбрана подсказка:', selectedValue);
        setCurrentFilter(selectedValue);
    };

    const displayedGrades = isFullscreen ? filteredGrades : filteredGrades.slice(0, 4);

    return (
        <InputSuggestionsProvider>
            <ContentView 
                orientation="vertical" 
                gap="calc(var(--gap-header-and-content) - 0.2em)"
                fullWidth={isFullscreen}
            >
                <Layout orientation="vertical" gap="0.5em" className="no-content-view">
                    
                    <Layout gap="10px" className="text__nowrap">
                        <Text variant="display" noContentView="true" dimmed="true">Оценки за</Text>
                        <SmartSearchInput 
                            id={isFullscreen ? "grades-filter-fullscreen" : "grades-filter"}
                            variant="display" 
                            noContentView="true"
                            suggestions={suggestions}
                            value={currentFilter}
                            onChange={handleInputChange}
                            onSuggestionSelect={handleSuggestionSelect}
                            placeholder="что угодно"
                        />
                    </Layout>
                    <SuggestionsContainer scroll={true} activeId={isFullscreen ? "grades-filter-fullscreen" : "grades-filter"} />
                </Layout>

                {/* Информация о поиске */}
                {isFullscreen && searchInfo && (
                    <Text variant="small" dimmed>
                        {searchInfo} • Найдено: {filteredGrades.length}
                    </Text>
                )}

                <CardView 
                    scroll={!isFullscreen} 
                    orientation="horizontal"
                    fullWidth={isFullscreen}
                >
                    {displayedGrades.map(grade => (
                        <CardGrade 
                            key={grade.id}
                            grade={grade.grade}
                            subject={grade.subject}
                            tip={grade.tip}
                            date={formatDate(grade.date)}
                        />
                    ))}
                    
                    {/* Сообщение если нет оценок (только когда есть фильтр) */}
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
            </ContentView>
        </InputSuggestionsProvider>
    );
}

export default Grades;