import { CardFlip } from "../../ui/card/CardFlip";
import { CardView } from "../../ui/cardView/cardView";
import "./grades.scss"
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { InputSuggestionsProvider } from "../../../context/InputSuggestionsContext";
import { ConnectableInput } from "../../ui/InputConnected/InputConnected";
import { SuggestionsContainer } from "../../ui/InputConnected/SuggestionsContainer";
import { Button } from "../../ui/button/button";
import { useState, useEffect, useMemo, useCallback } from "react";
import { hasAccountKey, getAccountKey, decryptData } from "../../../api/utils/crypto.jsx";

// Функции для работы с датами (без изменений)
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
		weekDayShort, weekDayFull,
		`${dayNumber}`, `${dayNumber}.${monthNumber}`,
		`${dayNumber}.${monthNumber}.${year}`,
		`${dayNumber} ${monthShort}`, `${dayNumber} ${monthLong}`,
		`${dayNumber} ${monthLong} ${year}`,
		`${dayNumber}/${monthNumber}`, `${monthNumber}.${dayNumber}`,
		'сегодня', 'today', 'вчера', 'yesterday'
	];
	
	let display;
	if (dateString === todayStr) display = 'Сегодня';
	else if (dateString === yesterdayStr) display = 'Вчера';
	else display = `${weekDayShort}, ${dayNumber} ${monthLong}`;
	
	return { display, search: searchVariants, isoDate: dateString };
};

const SmartSearchInput = ({ id, value, onChange, onSuggestionSelect, suggestions, variant = "body", ...props }) => {
	const [localValue, setLocalValue] = useState(value);
	
	const handleChange = (e) => {
		const newValue = e.target.value;
		setLocalValue(newValue);
		onChange?.(e);
	};
	
	const handleSuggestionSelect = (selectedValue) => {
		setLocalValue(selectedValue);
		onSuggestionSelect?.({ target: { value: selectedValue } });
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

const Grades = ({ isFullscreen = false, studentId = null }) => {
	const [allGrades, setAllGrades] = useState([]);
	const [filteredGrades, setFilteredGrades] = useState([]);
	const [currentFilter, setCurrentFilter] = useState("");
	const [searchInfo, setSearchInfo] = useState("Все оценки");
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	
	// Загрузка оценок при монтировании
	useEffect(() => {
		loadGrades();
	}, [studentId]);
	
	const loadGrades = async () => {
		try {
			// Проверяем авторизацию
			const token = localStorage.getItem('auth_token');
			if (!token || !hasAccountKey()) {
				// Используем мок-данные для неавторизованных
				setAllGrades(getMockGrades());
				setFilteredGrades(getMockGrades());
				setLoading(false);
				return;
			}
			
			// Загружаем реальные данные
			const accountKey = getAccountKey();
			
			// Если есть studentId, загружаем оценки конкретного студента
			const endpoint = studentId
				? `/api/students/${studentId}/grades`
				: '/api/grades/my'; // Endpoint для собственных оценок
			
			const response = await fetch(endpoint, {
				headers: { 'Authorization': `Bearer ${token}` }
			});
			
			if (!response.ok) {
				throw new Error('Ошибка загрузки оценок');
			}
			
			const data = await response.json();
			
			// Расшифровываем данные если нужно
			const decryptedGrades = await Promise.all(
				data.grades.map(async (grade) => {
					if (grade.encrypted_data) {
						try {
							const decryptedData = await decryptData(
								grade.encrypted_data,
								accountKey,
								'grade_encryption_salt' // Та же соль что и при шифровании
							);
							return {
								...grade,
								...JSON.parse(decryptedData)
							};
						} catch (err) {
							console.error('Decryption error:', err);
							return grade;
						}
					}
					return grade;
				})
			);
			
			setAllGrades(decryptedGrades);
			setFilteredGrades(decryptedGrades);
		} catch (err) {
			console.error('Error loading grades:', err);
			setError(err.message);
			// Фолбэк на мок-данные
			setAllGrades(getMockGrades());
			setFilteredGrades(getMockGrades());
		} finally {
			setLoading(false);
		}
	};
	
	// Мок-данные для демонстрации
	const getMockGrades = () => {
		const currentWeekDates = getCurrentWeekDates();
		return [
			{ id: 1, grade: "5", subject: "Математика", tip: "Алгебра", date: currentWeekDates[0], type: "lecture" },
			{ id: 2, grade: "4", subject: "Физика", tip: "Механика", date: currentWeekDates[0], type: "practice" },
			{ id: 3, grade: "5", subject: "Информатика", tip: "Программирование", date: currentWeekDates[1], type: "lab" },
			{ id: 4, grade: "", subject: "Химия", tip: "Органическая химия", date: currentWeekDates[1], type: "seminar" },
			{ id: 5, grade: "3", subject: "Биология", tip: "Генетика", date: currentWeekDates[2], type: "lecture" },
			{ id: 6, grade: "4", subject: "Математика", tip: "Геометрия", date: currentWeekDates[2], type: "practice" },
			{ id: 7, grade: "5", subject: "Литература", tip: "Русская классика", date: currentWeekDates[3], type: "seminar" },
		];
	};
	
	const dateSearchMap = useMemo(() => {
		const map = new Map();
		allGrades.forEach(grade => {
			if (!map.has(grade.date)) {
				map.set(grade.date, formatDateForSearch(grade.date));
			}
		});
		return map;
	}, [allGrades]);
	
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
			'лекция': 'lecture', 'лек': 'lecture',
			'практика': 'practice', 'прак': 'practice',
			'лабораторная': 'lab', 'лаба': 'lab',
			'семинар': 'seminar', 'сем': 'seminar'
		};
		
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
			let matchedDate = null;
			for (const [isoDate, dateInfo] of dateSearchMap) {
				if (dateInfo.search.some(searchTerm => searchTerm.toLowerCase().includes(lowerFilter))) {
					matchedDate = isoDate;
					break;
				}
			}
			
			if (matchedDate) {
				filtered = allGrades.filter(item => item.date === matchedDate);
				info = `Дата: ${formatDateForSearch(matchedDate).display}`;
			} else {
				const matchedSubjects = allGrades.filter(item =>
					item.subject.toLowerCase().includes(lowerFilter)
				).map(item => item.subject);
				const uniqueSubjects = [...new Set(matchedSubjects)];
				
				if (uniqueSubjects.length > 0) {
					filtered = allGrades.filter(item => uniqueSubjects.includes(item.subject));
					info = `Предмет: ${uniqueSubjects.join(', ')}`;
				} else {
					const matchedTypeKey = Object.keys(typeMap).find(type => lowerFilter.includes(type));
					if (matchedTypeKey) {
						const matchedType = typeMap[matchedTypeKey];
						filtered = allGrades.filter(item => item.type === matchedType);
						info = `Тип: ${matchedTypeKey}`;
					} else if (/[1-5]/.test(filterValue)) {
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
	
	const suggestions = useMemo(() => {
		const allSubjects = [...new Set(allGrades.map(item => item.subject))];
		const allTypes = [...new Set(allGrades.map(item => {
			const typeMap = {
				'lecture': 'Лекция', 'practice': 'Практика',
				'lab': 'Лабораторная', 'seminar': 'Семинар'
			};
			return typeMap[item.type] || item.type;
		}))];
		
		if (currentFilter.trim()) {
			const allSearchVariants = [];
			for (const [, dateInfo] of dateSearchMap) {
				allSearchVariants.push(...dateInfo.search);
			}
			const allOptions = [...allSearchVariants, ...allSubjects, ...allTypes];
			const lowerFilter = currentFilter.toLowerCase();
			const filtered = allOptions.filter(option => option.toLowerCase().includes(lowerFilter));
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
			
			const recentDates = datesWithGrades.map(date => formatDateForSearch(date).display);
			const topSubjects = allSubjects.slice(0, 3);
			
			return [...basicDates, ...recentDates, ...topSubjects].slice(0, 10);
		}
	}, [currentFilter, dateSearchMap, allGrades]);
	
	useEffect(() => {
		filterGrades(currentFilter);
	}, [currentFilter, filterGrades]);
	
	const handleInputChange = useCallback((e) => setCurrentFilter(e.target.value), []);
	const handleSuggestionSelect = useCallback((e) => setCurrentFilter(e.target.value), []);
	
	const displayedGrades = isFullscreen ? filteredGrades : filteredGrades.slice(0, 4);
	
	if (loading) {
		return (
			<Layout orientation="vertical" className="no-content-view" gap="var(--gap-header-and-content)">
				<Text variant="body" dimmed>Загрузка оценок...</Text>
			</Layout>
		);
	}
	
	return (
		<InputSuggestionsProvider>
			<Layout orientation="vertical" className="no-content-view" gap="var(--gap-header-and-content)">
				<Layout orientation="vertical" className="text__nowrap">
					<Text variant="title" dimmed="true">{allGrades.length} отметок</Text>
					<SmartSearchInput
						id={isFullscreen ? "grades-filter-fullscreen" : "grades-filter"}
						variant="display"
						suggestions={suggestions}
						value={currentFilter}
						onChange={handleInputChange}
						onSuggestionSelect={handleSuggestionSelect}
						placeholder="Найти отметки"
					/>
				</Layout>
				<SuggestionsContainer
					marginTop="calc(var(--gap-header-and-content) / -2)"
					scroll={true}
					activeId={isFullscreen ? "grades-filter-fullscreen" : "grades-filter"}
				/>
				
				{isFullscreen && searchInfo && (
					<Text variant="small" dimmed>
						{searchInfo} • Найдено: {filteredGrades.length}
					</Text>
				)}
				
				{error && (
					<Text variant="small" style={{ color: 'var(--color-error, #d00)' }}>
						{error} (показаны демо-данные)
					</Text>
				)}
				
				<CardView scroll={!isFullscreen} orientation="horizontal">
					{displayedGrades.map(grade => (
						<CardFlip
							key={grade.id}
							grade={grade.grade}
							date={formatDateForSearch(grade.date).display}
							subject={grade.subject}
							lessonType={grade.tip}
							attendance="80%"
							averageScore="4.2"
						/>
					))}
					
					{currentFilter.trim() && filteredGrades.length === 0 && (
						<Layout orientation="vertical" alignItems="center" gap="10px" padding="20px">
							<Text variant="body" dimmed>Нет оценок по запросу "{currentFilter}"</Text>
							<Button variant="ghost" onClick={() => setCurrentFilter("")}>
								Показать все оценки
							</Button>
						</Layout>
					)}
				</CardView>
			</Layout>
		</InputSuggestionsProvider>
	);
}

export default Grades;