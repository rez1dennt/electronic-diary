import {useState, useCallback} from "react";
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
	
	const navigate = useNavigate();
	const handleBack = () => navigate("/PersonalAccount");
	
	
	return (
		<InputSuggestionsProvider> <ContentView orientation="vertical" className="marginTop-is-default-padding"> <Layout
			className="hide-on-mobile" orientation="vertical" gap="20px"> <Layout space_between={true}> <Button
			onClick={handleBack} borderRadius="capsule" variant="border" isWide={true} icon={<ArrowLeftIcon/>}>Назад</Button>
			<Button borderRadius="capsule" variant="border" isWide={true} icon={<CheckIcon/>}>Сохранить</Button> </Layout>
			<Layout orientation="vertical" gap="10px" padding="var(--padding-card)" marginBottom="var(--padding-card)">
				<Layout orientation="vertical" gap="15px"> <ConnectableInput id="date" placeholder="день.месяц.год"
				                                                             variant="display"
				                                                             suggestions={['Сегодня', 'Вчера', 'Понедельник', 'Вторник']}></ConnectableInput>
					<SuggestionsContainer activeId="date"/>
				</Layout>
				<Layout orientation="vertical" gap="15px">
					<ConnectableInput
						id="lesson" placeholder="Лекция" variant="display"
						suggestions={['Лекция', 'Практика', 'Тест', 'Самостоятельная', 'Экзамен']}>
					</ConnectableInput>
				<SuggestionsContainer activeId="lesson"/>
				</Layout>
				<Layout orientation="vertical" gap="15px">
				<ConnectableInput
							id="subject" placeholder="Название предмета" variant="display"
							suggestions={['Элементы высшей математики', 'Архитектура баз данных', 'Компьютерные сети', 'Операционные системы']}>
				</ConnectableInput>
				<SuggestionsContainer activeId="subject"/>
				</Layout>
			</Layout>
		</Layout>
			<Layout
			className="hide-on-desktop no-content-view" orientation="vertical" gap="10px" marginBottom="20px">
				<Layout
			space_between={true}> <Button onClick={handleBack} icon={<ArrowLeftIcon/>} variant="border" isFloating={true}
		                                isNavigation={true}>
				</Button>
					<Button icon={<CheckIcon/>} variant="border"
					        isFloating={true} disabled={false}>
					</Button>
		</Layout>
				<Layout space_between={true} scroll={true}>
					<FilterMenu/>
				</Layout>
			</Layout>
			<Layout
			className="hide-on-mobile" orientation="vertical" marginBottom="15px" gap="15px">
				<Layout gap="10px">
					<Button
			borderRadius="capsule" isWide={true} variant={getButtonVariant()}
			onClick={isSelectMode || selectedCards.size > 0 ? toggleSelectAll : toggleSelectMode}>{getSelectButtonText()}
					</Button>
					<FilterMenu onSelectGroup={setGroupFilter}/>
					<HelperMenu/>
				</Layout>
			
			
			<ConnectableInput
				type="text"
				placeholder="Поиск студента"
				value={searchQuery}
				onChange={(e) => setSearchQuery(e.target.value)}
				className="student-search-input"
				variant="display"
			/>
		</Layout>
			
			<CardView  marginBottom="30px" orientation={orientation} scroll={scroll}>
				{cardsData
					.filter(card =>
						(groupFilter === "all" || card.additionalText === groupFilter) &&
						card.title.toLowerCase().includes(searchQuery.toLowerCase())
					)
					.map(card => (
						<CardStandart
							key={card.id}
							title={card.title}
							additionalText={card.grade ? card.grade.label : card.additionalText}
							active={selectedCards.has(card.id)}
							toggle={true}
							onClick={() => toggleCardSelection(card.id)}
							onContextMenu={(e) => handleCardContextMenu(e, card)}
							colorScheme={card.grade ? card.grade.color : card.color}
							style={{cursor: 'context-menu'}}
						/>
					))
				}
			</CardView>
			
			{/* FloatPanelView и остальной код остаётся без изменений */}
		</ContentView>
		</InputSuggestionsProvider>
	);
};

export default SubjectsPage;
