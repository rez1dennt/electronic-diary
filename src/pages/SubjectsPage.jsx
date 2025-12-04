import {useState, useMemo} from "react";

import {Button} from "../components/ui/button/button.jsx";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {ArrowLeftIcon, CheckIcon} from "../components/ui/icons/icons.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import "../components/SubjectsPage/SubjectsPage.scss";
import {useContextMenu} from "../components/ui/ContextMenu/ContextMenuProvider.jsx";
import {HelperMenu, FilterMenu} from "../components/GradesPage/Menus/Menus.jsx";
import SubjectsList from "../components/SubjectsPage/SubjectsList.jsx";
import SubjectsFloatPanel from "../components/SubjectsPage/SubjectsFloatPanel.jsx";
import {usePagedView} from "../components/ui/PageView/PageView.jsx"
import {InputSuggestionsProvider} from "../components/ui/InputConnected/InputConnectedContext.jsx";
import {SuggestionsContainer} from "../components/ui/InputConnected/SuggestionsContainer.jsx";
import {ConnectableInput} from "../components/ui/InputConnected/InputConnected.jsx"
import {useMediaQuery} from "../components/ui/mediaHook/mediaHook.jsx";
import {useNavigate} from "react-router-dom";

import {Text} from "../components/ui/text/text.jsx";
import SubjectsControls from "../components/SubjectsPage/SubjectsControls.jsx";
import {
	createUpdateCardGrade,
	createHandleCardContextMenu,
	createToggleCardSelection,
	createToggleSelectAll,
	createToggleSelectMode,
	computeFilteredSuggestions,
	createHandleSelectGrade
} from "../components/SubjectsPage/handlers.js";
import "../components/SubjectsPage/SubjectsPage.scss";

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
	
	const updateCardGrade = createUpdateCardGrade(setCardsData);
	const handleCardContextMenu = createHandleCardContextMenu(openContextMenu, updateCardGrade);
	const toggleCardSelectionFactory = createToggleCardSelection(setSelectedCards, setIsSelectMode);
	const toggleCardSelection = (cardId) => toggleCardSelectionFactory(cardId, isSelectMode);
	const toggleSelectAll = createToggleSelectAll(selectedCards, cardsData, setSelectedCards, setIsSelectMode);
	const toggleSelectMode = createToggleSelectMode(isSelectMode, setSelectedCards, setIsSelectMode);
	const filteredSuggestions = useMemo(() => computeFilteredSuggestions(cardsData, searchQuery), [cardsData, searchQuery]);
	const handleSelectGrade = createHandleSelectGrade(setCardsData, selectedCards);
	
	
	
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
				
				<SubjectsControls
					isSelectMode={isSelectMode}
					selectedCards={selectedCards}
					cardsData={cardsData}
					toggleSelectAll={toggleSelectAll}
					toggleSelectMode={toggleSelectMode}
					setGroupFilter={setGroupFilter}
					searchQuery={searchQuery}
					setSearchQuery={setSearchQuery}
					filteredSuggestions={filteredSuggestions}
				/>
			
				<SubjectsList
		 			cardsData={cardsData}
		 			groupFilter={groupFilter}
		 			searchQuery={searchQuery}
		 			orientation={orientation}
		 			scroll={scroll}
		 			selectedCards={selectedCards}
		 			toggleCardSelection={toggleCardSelection}
		 			handleCardContextMenu={handleCardContextMenu}
		 		/>
				
				<SubjectsFloatPanel
					pagedView={pagedView}
					searchQuery={searchQuery}
					setSearchQuery={setSearchQuery}
					filteredSuggestions={filteredSuggestions}
					handleSelectGrade={handleSelectGrade}
				/>
			</ContentView>
		</InputSuggestionsProvider>
	);
};

export default SubjectsPage;
