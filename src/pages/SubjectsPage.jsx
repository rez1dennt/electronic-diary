import {useState, useCallback, useMemo} from "react";

import {Button} from "../components/ui/button/button.jsx";
import {CardStandart} from "../components/ui/card/card.jsx";
import {CardView} from "../components/ui/cardView/cardView.jsx";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {ArrowLeftIcon, CheckIcon, SelectIcon} from "../components/ui/icons/icons.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import "../components/ListSubjects/SubjectsPage.scss";
import {useContextMenu} from "../components/ui/ContextMenu/ContextMenuProvider.jsx";
import {HelperMenu, FilterMenu} from "../components/GradesPage/Menus/Menus.jsx";
import {GradesKeyboard} from "../components/GradesPage/Keyboard/Keyboard.jsx";
import {FloatPanelView} from "../components/ui/FloatPanelView/FloatPanelView.jsx";
import {usePagedView, Pages, Dots} from "../components/ui/PageView/PageView.jsx"
import {InputSuggestionsProvider} from "../components/ui/InputConnected/InputConnectedContext.jsx";
import {SuggestionsContainer} from "../components/ui/InputConnected/SuggestionsContainer.jsx";
import {ConnectableInput} from "../components/ui/InputConnected/InputConnected.jsx"
import {useMediaQuery} from "../components/ui/mediaHook/mediaHook.jsx";
import {useNavigate} from "react-router-dom";
import {Text} from "../components/ui/text/text.jsx";

const SubjectsPage = () => {
	const [selectedCards, setSelectedCards] = useState(new Set());
	const [isSelectMode, setIsSelectMode] = useState(false);
	const {openContextMenu} = useContextMenu();
	const pagedView = usePagedView(2);

	const [groupFilter, setGroupFilter] = useState("all");
	const [searchQuery, setSearchQuery] = useState("");
	
	const isMobile = useMediaQuery('(max-width: 768px)');
	const orientation = isMobile ? 'horizontal' : 'vertical';
	const scroll = isMobile ? 'true' : 'false';
	
	const [cardsData, setCardsData] = useState([
		{id: 1, title: "Айсин Рамиль", additionalText: "1 п/г", color: "green", grade: null},
		{id: 2, title: "Архипова Полина", additionalText: "1 п/г", color: "yellow", grade: null},
		{id: 3, title: "Бахтинов Дмитрий", additionalText: "1 п/г", color: "red", grade: null},
		{id: 4, title: "Щовель Александр", additionalText: "2 п/г", color: "default", grade: null},
		{id: 5, title: "Конфето Саша", additionalText: "2 п/г", color: "orange", grade: null},
		{id: 6, title: "Ахметов Данич", additionalText: "1 п/г", color: "blue", grade: null},
		{id: 7, title: "Шмыгалев Ваня", additionalText: "2 п/г", color: "purple", grade: null},
	]);
	
	const handleCardContextMenu = (e, card) => {
		e.preventDefault();
		e.stopPropagation();
		
		const grades = [
			{label: "Отлично", color: "green"},
			{label: "Хорошо", color: "yellow"},
			{label: "Тройка", color: "orange"},
			{label: "Плохо", color: "red"}
		];
		
		const absences = [
			{label: "Не был", color: "red"},
			{label: "Болеет", color: "blue"},
			{label: "По документу", color: "purple"}
		];
		
		const menuItems = [
			{
				label: "Отметка",
				children: grades.map(g => ({
					label: g.label,
					color: g.color,
					onClick: () => updateCardGrade(card.id, g.label, g.color)
				}))
			},
			{
				label: "Отсутствие",
				children: absences.map(a => ({
					label: a.label,
					color: a.color,
					onClick: () => updateCardGrade(card.id, a.label, a.color)
				}))
			},
			{label: "Экзамен", onClick: () => updateCardGrade(card.id, "Экзамен", "default")}
		];
		
		openContextMenu(e.clientX, e.clientY, menuItems, {textOnly: false});
	};
	
	const updateCardGrade = (cardId, gradeLabel, gradeColor) => {
		setCardsData(prev =>
			prev.map(card =>
				card.id === cardId ? {...card, grade: {label: gradeLabel, color: gradeColor}} : card
			)
		);
	};
	
	const toggleCardSelection = useCallback((cardId) => {
		if (!isSelectMode) setIsSelectMode(true);
		setSelectedCards(prev => {
			const newSelected = new Set(prev);
			if (newSelected.has(cardId)) newSelected.delete(cardId);
			else newSelected.add(cardId);
			return newSelected;
		});
	}, [isSelectMode]);
	
	const toggleSelectAll = useCallback(() => {
		if (selectedCards.size === cardsData.length) setSelectedCards(new Set());
		else setSelectedCards(new Set(cardsData.map(c => c.id)));
		setIsSelectMode(true);
	}, [selectedCards.size, cardsData]);
	
	const toggleSelectMode = useCallback(() => {
		if (isSelectMode) {
			setSelectedCards(new Set());
			setIsSelectMode(false);
		} else setIsSelectMode(true);
	}, [isSelectMode]);
	
	const getSelectButtonText = () => {
		if (!isSelectMode || selectedCards.size === 0) return `Выбрать`;
		if (selectedCards.size === cardsData.length) return "Снять всех";
		return `Выбрать ${selectedCards.size}`;
	};
	
	const getButtonVariant = () => {
		if (!isSelectMode && selectedCards.size === 0) return "border";
		return "primary";
	};
	
	const filteredSuggestions = useMemo(() => {
		return [...new Set(
			cardsData.map(c => c.title)
				.filter(title => title.toLowerCase().includes(searchQuery.toLowerCase()))
		)];
	}, [searchQuery, cardsData]);
	
	
	const handleSelectGrade = (gradeLabel) => {
		setCardsData(prev =>
			prev.map(card => {
				if (selectedCards.has(card.id)) {
					// Определяем цвет по gradeLabel
					let color = 'default';
					switch(gradeLabel) {
						case '5': color = 'green'; break;
						case '4': color = 'yellow'; break;
						case '3': color = 'orange'; break;
						case '2': color = 'red'; break;
						case 'Зачет': color = 'green'; break;
						case 'Незачет': color = 'red'; break;
						case 'Не был': color = 'red'; break;
						case 'По документу': color = 'purple'; break;
						default: color = 'default';
					}
					
					return { ...card, grade: { label: gradeLabel, color } };
				}
				return card;
			})
		);
	};
	
	
	
	const navigate = useNavigate();
	const handleBack = () => navigate("/PersonalAccount");
	
	return (
		<InputSuggestionsProvider>
			<ContentView orientation="vertical" className="marginTop-is-default-padding">
				<Layout className="hide-on-mobile" orientation="vertical" gap="20px">
					<Layout space_between={true}>
						<Button onClick={handleBack} borderRadius="capsule" variant="border" isWide={true} icon={<ArrowLeftIcon/>}>Назад</Button>
						<Button borderRadius="capsule" variant="border" isWide={true} icon={<CheckIcon/>}>Сохранить</Button>
					</Layout>
					<Layout orientation="vertical" gap="10px" padding="var(--padding-card)" marginBottom="var(--padding-card)">
						<Layout orientation="vertical" gap="15px">
							<ConnectableInput
								id="date"
								placeholder="день.месяц.год"
								variant="display"
								suggestions={['Сегодня', 'Вчера', 'Понедельник', 'Вторник']}
							/>
							<SuggestionsContainer activeId="date"/>
						</Layout>
						<Layout orientation="vertical" gap="15px">
							<ConnectableInput
								id="lesson"
								placeholder="Лекция"
								variant="display"
								suggestions={['Лекция', 'Практика', 'Тест', 'Самостоятельная', 'Экзамен']}
							/>
							<SuggestionsContainer activeId="lesson"/>
						</Layout>
						<Layout orientation="vertical" gap="15px">
							<ConnectableInput
								id="subject"
								placeholder="Название предмета"
								variant="display"
								suggestions={['Элементы высшей математики', 'Архитектура баз данных', 'Компьютерные сети', 'Операционные системы']}
							/>
							<SuggestionsContainer activeId="subject"/>
						</Layout>
					</Layout>
				</Layout>
				
				<Layout className="hide-on-desktop no-content-view" orientation="vertical" gap="10px" marginBottom="20px">
					<Layout space_between={true}>
						<Button onClick={handleBack} icon={<ArrowLeftIcon/>} variant="border" isFloating={true} isNavigation={true}/>
						<Button icon={<CheckIcon/>} variant="border" isFloating={true} disabled={false}/>
					</Layout>
					<Layout space_between={true} scroll={true}>
						<FilterMenu onSelectGroup={setGroupFilter}/>
					</Layout>
				</Layout>
				
				<Layout className="hide-on-mobile" orientation="vertical" marginBottom="15px" gap="15px">
					<Layout gap="10px">
						<Button
							borderRadius="capsule" isWide={true} variant={getButtonVariant()}
							onClick={isSelectMode || selectedCards.size > 0 ? toggleSelectAll : toggleSelectMode}>{getSelectButtonText()}
						</Button>
						<FilterMenu onSelectGroup={setGroupFilter}/>
						<HelperMenu/>
					</Layout>
					
					<ConnectableInput
						id="student"
						placeholder="Поиск студента"
						variant="display"
						value={searchQuery}  // убрал "|| ''"
						onChange={(e) => setSearchQuery(e.target.value)}
						suggestions={filteredSuggestions} // useMemo
	
					/>
			
				</Layout>
			
				<CardView marginBottom="30px" orientation={orientation} scroll={scroll}>
					{cardsData
						.filter(card =>
							(groupFilter === "all" || card.additionalText === groupFilter) &&
							card.title.toLowerCase().includes(searchQuery.toLowerCase())
						)
						.map(card => (
							<CardStandart
								key={card.id}
								title={card.title}
								additionalText={  card.additionalText}
								element={card.grade ? <Text variant="caption">{card.grade.label}</Text> : null}
								toggle={true}
								onClick={() => toggleCardSelection(card.id)}
								onContextMenu={(e) => handleCardContextMenu(e, card)}
								colorScheme={card.grade ? card.grade.color : card.color}
								shake={selectedCards.has(card.id)} // <-- shake включается, если карточка выбрана
								style={{ cursor: 'context-menu' }}
							/>
						))
					}
				</CardView>
				
				<FloatPanelView gap="40px" className="text__nowrap hide-on-desktop">
					<Pages pagedView={pagedView}>
						<ContentView orientation="vertical" gap="30px">
							<Layout orientation="vertical" gap="15px" className="no-content-view">
								<ConnectableInput
									id="student"
									placeholder="Поиск студента"
									variant="display"
									value={searchQuery || ""}
									onChange={(e) => setSearchQuery(e.target.value)}
									suggestions={filteredSuggestions}
									
								/>
								<SuggestionsContainer activeId="student" scroll={true} />
							</Layout>
							
							<Layout orientation="vertical" gap="15px" className="no-content-view">
								<ConnectableInput id="lesson" placeholder="Лекция" variant="display"
								                  suggestions={['Лекция','Практика','Тест','Самостоятельная','Экзамен']}
								/>
								<SuggestionsContainer activeId="lesson" scroll={true} />
							</Layout>
							
							<Layout orientation="vertical" gap="15px" className="no-content-view">
								<ConnectableInput id="date" placeholder="день.месяц.год" variant="display"
								                  suggestions={['Сегодня','Вчера','Понедельник','Вторник']}
								/>
								<SuggestionsContainer activeId="date" scroll={true} />
							</Layout>
						</ContentView>
						<ContentView orientation="vertical" gap="20px">
							<Layout orientation="vertical" className="no-content-view" gap="15px">
								<Layout orientation="horizontal" gap="15px" space_between={true}>
									<ConnectableInput
										id="student"
										placeholder="Поиск студента"
										variant="display"
										value={searchQuery}  // убрал "|| ''"
										onChange={(e) => setSearchQuery(e.target.value)}
										suggestions={filteredSuggestions} // useMemo
										
									/>
									<Button variant="border" icon={<SelectIcon />} borderRadius="capsule" isFloating={true} />
								</Layout>
								<SuggestionsContainer activeId="student" scroll="true" />
							</Layout>
							<GradesKeyboard onSelectGrade={handleSelectGrade} />
						</ContentView>
					</Pages>
					<Dots pagedView={pagedView} />
				</FloatPanelView>
			</ContentView>
		</InputSuggestionsProvider>
	);
};

export default SubjectsPage;
