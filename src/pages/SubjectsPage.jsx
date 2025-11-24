import { useState, useCallback } from "react";
import { Button } from "../components/ui/button/button.jsx";
import { CardStandart } from "../components/ui/card/card.jsx";
import { CardView } from "../components/ui/cardView/cardView.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { ArrowLeftIcon, CheckIcon, HamburgerIcon, SelectIcon } from "../components/ui/icons/icons.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { Text } from "../components/ui/text/text.jsx";
import "../components/ListSubjects/SubjectsPage.scss";
import { useContextMenu } from "../components/ui/ContextMenu/ContextMenuProvider.jsx";
import { HelperMenu, LessonMenu } from "../components/GradesPage/Menus/Menus.jsx";
import { GradesKeyboard } from "../components/GradesPage/Keyboard/Keyboard.jsx";
import { FloatPanelView } from "../components/ui/FloatPanelView/FloatPanelView.jsx";
import { usePagedView, Pages, Dots } from "../components/ui/PageView/PageView.jsx"
import { InputSuggestionsProvider } from "../components/ui/InputConnected/InputConnectedContext.jsx";
import { SuggestionsContainer } from "../components/ui/InputConnected/SuggestionsContainer.jsx";
import { ConnectableInput } from "../components/ui/InputConnected/InputConnected.jsx"
import { Input } from "../components/ui/Input/Input.jsx"


const SubjectsPage = () => {
	const [selectedCards, setSelectedCards] = useState(new Set());
	const [isSelectMode, setIsSelectMode] = useState(false);
	const { openContextMenu } = useContextMenu();
	const pagedView = usePagedView(2);
	
	// Данные карточек
	const cardsData = [
		{ id: 1, title: "Айсин Рамиль", additionalText: "1 п/г" },
		{ id: 2, title: "Айсин Рамиль", additionalText: "1 п/г" },
		{ id: 3, title: "Айсин Рамиль", additionalText: "1 п/г" },
		{ id: 4, title: "Айсин Рамиль", additionalText: "1 п/г" },
		{ id: 5, title: "Айсин Рамиль", additionalText: "1 п/г" },
		{ id: 6, title: "Айсин Рамиль", additionalText: "1 п/г" },
		{ id: 7, title: "Айсин Рамиль", additionalText: "1 п/г" },
	];
	
	// Обработчик контекстного меню для карточки
	const handleCardContextMenu = (e, card) => {
		e.preventDefault();
		e.stopPropagation();
		
		const menuItems = [
			{
				label: "Отметка",
				children: [
					{
						label: "Отлично",
						onClick: () => {
						
						},
						color: "green"
					},
					{
						label: "Хорошо",
						onClick: () => {
				
						},
						color: "yellow"
					},
					{
						label: "Тройка",
						onClick: () => {
					
						},
						color: "orange"
					},
					{
						label: "Плохо",
						onClick: () => {
					
						},
						color: "red"
					}
				]
			},
			{
				label: "Отсутствие",
				children: [
					{
						label: "Не был",
						onClick: () => {
			
						},
						color: "red"
					},
					{
						label: "Болеет",
						onClick: () => {
					
						},
						color: "blue"
					},
					{
						label: "По документу",
						onClick: () => {
						
						},
						color: "purple"
					}
				]
			},
			{
				label: "Экзамен",
				onClick: () => {
	
				}
			}
		];
		
		openContextMenu(e.clientX, e.clientY, menuItems, { textOnly: true });
	};
	
	// Переключение выбора карточки
	const toggleCardSelection = useCallback((cardId) => {
		// Автоматически включаем режим выбора при первом клике на карточку
		if (!isSelectMode) {
			setIsSelectMode(true);
		}
		
		setSelectedCards(prev => {
			const newSelected = new Set(prev);
			if (newSelected.has(cardId)) {
				newSelected.delete(cardId);
			} else {
				newSelected.add(cardId);
			}
			return newSelected;
		});
	}, [isSelectMode]);
	
	// Выбрать все / снять всех
	const toggleSelectAll = useCallback(() => {
		if (selectedCards.size === cardsData.length) {
			// Если все выбраны - снимаем выделение
			setSelectedCards(new Set());
		} else {
			// Выбираем все карточки
			const allCardIds = cardsData.map(card => card.id);
			setSelectedCards(new Set(allCardIds));
			// Гарантируем, что режим выбора включен
			setIsSelectMode(true);
		}
	}, [selectedCards.size, cardsData]);
	
	// Включение/выключение режима выбора
	const toggleSelectMode = useCallback(() => {
		if (isSelectMode) {
			// Выход из режима выбора - сбрасываем выделение
			setSelectedCards(new Set());
			setIsSelectMode(false);
		} else {
			// Вход в режим выбора
			setIsSelectMode(true);
		}
	}, [isSelectMode]);
	
	// Текст для кнопки выбора
	const getSelectButtonText = () => {
		if (!isSelectMode && selectedCards.size === 0) {
			return "Выбрать";
		}
		
		if (selectedCards.size === cardsData.length) {
			return "Снять всех";
		}
		
		return `Выбрано: ${selectedCards.size}`;
	};
	
	// Получаем цвет кнопки в зависимости от состояния
	const getButtonVariant = () => {
		if (!isSelectMode && selectedCards.size === 0) {
			return "primary";
		}
		
		if (selectedCards.size === cardsData.length) {
			return "red";
		}
		
		return "primary";
	};
	
	// Всегда включаем toggle режим, если есть выбранные карточки или включен режим выбора
	const shouldShowToggle = isSelectMode || selectedCards.size > 0;
	
	return (
		<>

			<InputSuggestionsProvider>
				<ContentView orientation="vertical" className="marginTop-is-default-padding">
					<Layout className="hide-on-mobile" space_between={true} marginBottom="30px" align="end">
						<Layout orientation="vertical" gap="10px">
							<Layout orientation="vertical" gap="15px">
								<ConnectableInput id="date" placeholder="день.месяц.год" variant="header"
								suggestions={[
									'Сегодня',
									'Вчера', 
									'Понедельник', 
									'Вторник'
								]}></ConnectableInput>

								<SuggestionsContainer activeId="date"/>
							</Layout>

							<Layout orientation="vertical" gap="15px">
								<ConnectableInput id="subject" placeholder="Название предмета" variant="display"
								suggestions={[
									'Элементы высшей математики',
									'Архитектура баз данных', 
									'Компьютерные сети', 
									'Операционные системы'
								]}></ConnectableInput>

								<SuggestionsContainer activeId="subject"/>
							</Layout>
						</Layout>
						<Button icon={<HamburgerIcon />} noContentView="true">
							Вид
						</Button>
					</Layout>

					<Layout className="hide-on-desktop" space_between={true} marginBottom="30px">
						<Button icon={<ArrowLeftIcon />} variant="border" isFloating={true} isNavigation={true}>
							
						</Button>

						<Button icon={<CheckIcon />} variant="border" isFloating={true} disabled={false}>
							
						</Button>
					</Layout>
					
					<CardView
						marginBottom="30px"
						scroll={true}
					>
						{cardsData.map(card => (
							<CardStandart
								key={card.id}
								title={card.title}
								additionalText={card.additionalText}
								active={selectedCards.has(card.id)}
								toggle={shouldShowToggle}
								onClick={() => toggleCardSelection(card.id)}
								onContextMenu={(e) => handleCardContextMenu(e, card)}
								colorScheme={selectedCards.has(card.id) ? "white" : "default"}
							
								style={{cursor: 'context-menu'}}
							/>
						))}
					</CardView>
					
					<Layout space_between={true} scroll="true">
						<Layout gap="10px">
							<HelperMenu/>
							<LessonMenu/>
						</Layout>
						
						<Button
						
							variant={getButtonVariant()}
							icon={<SelectIcon />}
							className="text__nowrap hide-on-mobile"
							onClick={isSelectMode || selectedCards.size > 0 ? toggleSelectAll : toggleSelectMode}
						>
							{getSelectButtonText()}
						</Button>
					</Layout>
				</ContentView>

				<FloatPanelView gap="30px" className="text__nowrap hide-on-desktop">

					<Pages pagedView={pagedView}>
						<ContentView orientation="vertical" gap="40px">
							<Layout orientation="vertical" gap="15px">
								<ConnectableInput id="subject" placeholder="Название предмета" variant="display"
								suggestions={[
									'Элементы высшей математики',
									'Архитектура баз данных', 
									'Компьютерные сети', 
									'Операционные системы'
								]}></ConnectableInput>

								<SuggestionsContainer activeId="subject" scroll="true"/>
							</Layout>

							<Layout orientation="vertical" gap="15px">
								<ConnectableInput id="date" placeholder="день.месяц.год" variant="display"
								suggestions={[
									'Сегодня',
									'Вчера', 
									'Понедельник', 
									'Вторник'
								]}></ConnectableInput>

								<SuggestionsContainer activeId="date" scroll="true"/>
							</Layout>
						</ContentView>

						<ContentView orientation="vertical" gap="20px">
							<Layout orientation="vertical" gap="15px">
								<ConnectableInput id="studentName" placeholder="Поиск студента" variant="display"
								suggestions={[
									'Айсин Рамиль',
									'Аникина дарья', 
									'Архипова Полина'
								]}></ConnectableInput>

								<SuggestionsContainer activeId="studentName" scroll="true"/>
							</Layout>

							<GradesKeyboard/>
						</ContentView>
					</Pages>

					<Dots pagedView={pagedView} />
					
				</FloatPanelView>
			</InputSuggestionsProvider>
		</>
	);
};

export default SubjectsPage;