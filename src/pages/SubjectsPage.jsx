import { useState, useCallback } from "react";
import { Button } from "../components/ui/button/button.jsx";
import { CardStandart } from "../components/ui/card/card.jsx";
import { CardView } from "../components/ui/cardView/cardView.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { HamburgerIcon, SelectIcon } from "../components/ui/icons/icons.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { Text } from "../components/ui/text/text.jsx";
import "../components/ListSubjects/SubjectsPage.scss";
import { useContextMenu } from "../components/ui/ContextMenu/ContextMenuProvider.jsx";

const SubjectsPage = () => {
	const [selectedCards, setSelectedCards] = useState(new Set());
	const [isSelectMode, setIsSelectMode] = useState(false);
	const { openContextMenu } = useContextMenu();
	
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
		<ContentView orientation="vertical">
			<Layout space_between={true} marginBottom="30px">
				<Layout orientation="vertical">
					<Text variant="display" className="subjects__title">
						Дата
					</Text>
					<Text underlineVariant="dotted" variant="display">
						Информационные технологии
					</Text>
				</Layout>
				<Button icon={<HamburgerIcon />} noContentView="true">
					Вид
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
			
			<Layout className="SubjectsPage__bottom" space_between={true}>
				<Layout className="SubjectsPage__button" gap="10px">
					<Button variant="transparent">
						Помощник
					</Button>
					<Button variant="transparent">
						Занятие
					</Button>
				</Layout>
				
				<Button
					variant={getButtonVariant()}
					icon={<SelectIcon />}
					className="text__nowrap"
					onClick={isSelectMode || selectedCards.size > 0 ? toggleSelectAll : toggleSelectMode}
				>
					{getSelectButtonText()}
				</Button>
			</Layout>
		</ContentView>
	);
};

export default SubjectsPage;