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
import { HelperMenu, LessonMenu, FilterMenu } from "../components/GradesPage/Menus/Menus.jsx";
import { GradesKeyboard } from "../components/GradesPage/Keyboard/Keyboard.jsx";
import { FloatPanelView } from "../components/ui/FloatPanelView/FloatPanelView.jsx";
import { usePagedView, Pages, Dots } from "../components/ui/PageView/PageView.jsx"
import { InputSuggestionsProvider } from "../components/ui/InputConnected/InputConnectedContext.jsx";
import { SuggestionsContainer } from "../components/ui/InputConnected/SuggestionsContainer.jsx";
import { ConnectableInput } from "../components/ui/InputConnected/InputConnected.jsx"
import { Input } from "../components/ui/Input/Input.jsx"
import { useMediaQuery } from "../components/ui/mediaHook/mediaHook.jsx";
import { useNavigate } from "react-router-dom";


const SubjectsPage = () => {
	const [selectedCards, setSelectedCards] = useState(new Set());
	const [isSelectMode, setIsSelectMode] = useState(false);
	const { openContextMenu } = useContextMenu();
	const pagedView = usePagedView(2);

	const isMobile = useMediaQuery('(max-width: 768px)'); // или другое значение
  	const orientation = isMobile ? 'horizontal' : 'vertical';
	const scroll = isMobile ? 'true' : 'false';

	// Данные карточек
	const cardsData = [
		{ id: 1, title: "Айсин Рамиль", additionalText: "1 п/г", color: "green" },
		{ id: 2, title: "Айсин Рамиль", additionalText: "1 п/г", color: "yellow" },
		{ id: 3, title: "Айсин Рамиль", additionalText: "1 п/г", color: "red" },
		{ id: 4, title: "Айсин Рамиль", additionalText: "1 п/г", color: "default" },
		{ id: 5, title: "Айсин Рамиль", additionalText: "1 п/г", color: "orange" },
		{ id: 6, title: "Айсин Рамиль", additionalText: "1 п/г", color: "blue" },
		{ id: 7, title: "Айсин Рамиль", additionalText: "1 п/г", color: "purple" },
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

		openContextMenu(e.clientX, e.clientY, menuItems, { textOnly: false });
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
		if (!isSelectMode || selectedCards.size === 0) {
			return `Выбрать`;
		}

		if (selectedCards.size === cardsData.length) {
			return "Снять всех";
		}

		return `Выбрать ${selectedCards.size}`;
	};

	// Получаем цвет кнопки в зависимости от состояния
	const getButtonVariant = () => {
		if (!isSelectMode && selectedCards.size === 0) {
			return "border";
		}

		if (selectedCards.size === cardsData.length) {
			return "primary";
		}

		return "primary";
	};

	// Всегда включаем toggle режим, если есть выбранные карточки или включен режим выбора
	const shouldShowToggle = isSelectMode || selectedCards.size > 0;


	const navigate = useNavigate();
	// ... остальной код ...

	// Обработчик кнопки "Назад" - на конкретный путь
	const handleBack = () => {
		navigate("/PersonalAccount");
	}

	return (
		<>

			<InputSuggestionsProvider>
				<ContentView orientation="vertical" className="marginTop-is-default-padding">
					<Layout className="hide-on-mobile" orientation="vertical" gap="20px">
						<Layout space_between={true}>
							<Button onClick={handleBack} borderRadius="capsule" variant="border" isWide={true} icon={<ArrowLeftIcon />}>Назад</Button>
							<Button borderRadius="capsule" variant="border" isWide={true} icon={<CheckIcon />}>Сохранить</Button>
						</Layout>
						<Layout orientation="vertical" gap="10px" padding="var(--padding-card)" marginBottom="var(--padding-card)">
							<Layout orientation="vertical" gap="15px">
								<ConnectableInput id="date" placeholder="день.месяц.год" variant="display"
									suggestions={[
										'Сегодня',
										'Вчера',
										'Понедельник',
										'Вторник'
									]}></ConnectableInput>

								<SuggestionsContainer activeId="date" />
							</Layout>

							<Layout orientation="vertical" gap="15px">
								<ConnectableInput id="lesson" placeholder="Лекция" variant="display"
									suggestions={[
										'Лекция',
										'Практика',
										'Тест',
										'Самостоятельная',
										'Экзамен'
									]}></ConnectableInput>

								<SuggestionsContainer activeId="lesson" />
							</Layout>

							<Layout orientation="vertical" gap="15px">
								<ConnectableInput id="subject" placeholder="Название предмета" variant="display"
									suggestions={[
										'Элементы высшей математики',
										'Архитектура баз данных',
										'Компьютерные сети',
										'Операционные системы'
									]}></ConnectableInput>

								<SuggestionsContainer activeId="subject" />
							</Layout>
						</Layout>
					</Layout>
					<Layout className="hide-on-desktop no-content-view" orientation="vertical" gap="10px" marginBottom="20px">
						<Layout space_between={true}>
							<Button onClick={handleBack} icon={<ArrowLeftIcon />} variant="border" isFloating={true} isNavigation={true}>

							</Button>

							<Button icon={<CheckIcon />} variant="border" isFloating={true} disabled={false}>

							</Button>
						</Layout>

						<Layout space_between={true} scroll={true}>
							<FilterMenu/>
						</Layout>
					</Layout>

					<Layout className="hide-on-mobile" orientation="vertical" marginBottom="15px" gap="15px">
						<Layout gap="10px">
							<Button borderRadius="capsule" isWide={true} variant={getButtonVariant()}
							onClick={isSelectMode || selectedCards.size > 0 ? toggleSelectAll : toggleSelectMode}>{getSelectButtonText()}</Button>
							<FilterMenu />
							<HelperMenu />
							
						</Layout>

						<CardStandart
							title={<ConnectableInput id="student" placeholder="Поиск студента" variant="header"
								suggestions={cardsData.map(card => card.title)}></ConnectableInput>}

							orientation="vertical"
							variant="border">

						</CardStandart>
					</Layout>

					<CardView
						marginBottom="30px"
						orientation={orientation}
						scroll={scroll}
					>
						{cardsData.map(card => (
							<CardStandart
								key={card.id}
								title={card.title}
								additionalText={card.additionalText}
								active={selectedCards.has(card.id)}
								toggle={true}
								onClick={() => toggleCardSelection(card.id)}
								onContextMenu={(e) => handleCardContextMenu(e, card)}
								colorScheme={card.color}

								style={{ cursor: 'context-menu' }}
							/>
						))}
					</CardView>
				</ContentView>

				<FloatPanelView gap="40px" className="text__nowrap hide-on-desktop">

					<Pages pagedView={pagedView}>
						<ContentView orientation="vertical" gap="30px">
							<Layout orientation="vertical" gap="15px" className="no-content-view">
								<ConnectableInput id="subject" placeholder="Название предмета" variant="display"
									suggestions={[
										'Элементы высшей математики',
										'Архитектура баз данных',
										'Компьютерные сети',
										'Операционные системы'
									]}></ConnectableInput>

								<SuggestionsContainer activeId="subject" scroll={true} />
							</Layout>
							

							<Layout orientation="vertical" gap="15px" className="no-content-view">
								<ConnectableInput id="lesson" placeholder="Лекция" variant="display"
									suggestions={[
										'Лекция',
										'Практика',
										'Тест',
										'Самостоятельная',
										'Экзамен'
									]}></ConnectableInput>

								<SuggestionsContainer activeId="lesson" scroll={true} />
							</Layout>

							<Layout orientation="vertical" gap="15px" className="no-content-view">
								<ConnectableInput id="date" placeholder="день.месяц.год" variant="display"
									suggestions={[
										'Сегодня',
										'Вчера',
										'Понедельник',
										'Вторник'
									]}></ConnectableInput>

								<SuggestionsContainer activeId="date" scroll={true} />
							</Layout>
						</ContentView>

						<ContentView orientation="vertical" gap="20px">
							<Layout orientation="vertical" className="no-content-view" gap="15px">
								<Layout orientation="horizontal" gap="15px" space_between={true}>
									<ConnectableInput id="student" placeholder="Поиск студента" variant="display"
										suggestions={[
											'Айсин Рамиль',
											'Аникина дарья', 
											'Архипова Полина'
										]}></ConnectableInput>

									<Button variant="border" icon={<SelectIcon />} borderRadius="capsule" isFloating={true} />
								</Layout>

								<SuggestionsContainer activeId="student" scroll="true" />
							</Layout>

							<GradesKeyboard />
						</ContentView>
					</Pages>

					<Dots pagedView={pagedView} />

				</FloatPanelView>
			</InputSuggestionsProvider>
		</>
	);
};

export default SubjectsPage;