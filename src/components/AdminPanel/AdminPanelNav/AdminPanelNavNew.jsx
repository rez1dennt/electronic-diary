import "./AdminPanelNav.scss";
import { Button } from "../../ui/button/button.jsx";
import { CardStandart } from "../../ui/card/card.jsx";
import { ContentView } from "../../ui/ContentView/ContentView.jsx";
import { AddStudentCard } from "../AddStudentCard/AddStudentCard.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { ArrowLeftIcon, SelectIcon, CrownIcon, PlusIcon, FileIcon, UserIcon, CheckIcon } from "../../ui/icons/icons.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";
import { useState, useCallback } from "react";
import { useContextMenu } from "../../ui/ContextMenu/ContextMenuProvider.jsx";
import { FloatPanelView } from "../../ui/FloatPanelView/FloatPanelView.jsx";
import { ConnectableInput } from "../../ui/InputConnected/InputConnected.jsx";
import { InputSuggestionsProvider } from "../../ui/InputConnected/InputConnectedContext.jsx";
import { SuggestionsContainer } from "../../ui/InputConnected/SuggestionsContainer.jsx";
import { AdminKeyboard } from "../AdminKeyboard/AdminKeyboard.jsx";
import { usePagedView, Pages } from "../../ui/PageView/PageView.jsx";


export const AdminPanelNavNew = () => {

	const pagedView = usePagedView(1);
	const [students, setStudents] = useState([
		{ id: 1, name: "Айсин Рамиль", group: "1 п/г", isAdmin: false },
		{ id: 2, name: "Айсин Рамиль", group: "1 п/г", isAdmin: false },
		{ id: 3, name: "Архипова Полина", group: "1 п/г", isAdmin: true },
		{ id: 4, name: "Айсин Рамиль", group: "1 п/г", isAdmin: false },
		{ id: 5, name: "Айсин Рамиль", group: "1 п/г", isAdmin: false }
	]);

	const [isAddingStudent, setIsAddingStudent] = useState(false);
	const [newStudentLastName, setNewStudentLastName] = useState("");
	const [newStudentFirstName, setNewStudentFirstName] = useState("");
	const [newStudentGroup, setNewStudentGroup] = useState("");

	const { openContextMenu } = useContextMenu();

	const toggleAdmin = useCallback((studentId) => {

		setStudents(prev => prev.map(student =>
			student.id === studentId ? { ...student, isAdmin: !student.isAdmin } : student
		));
	}, []);

	const deleteStudent = useCallback((studentId) => {

		setStudents(prev => prev.filter(student => student.id !== studentId));
	}, []);

	const startAddingStudent = useCallback(() => {
		setIsAddingStudent(true);
		setNewStudentLastName("");
		setNewStudentFirstName("");
		setNewStudentGroup("");
	}, []);

	const cancelAddingStudent = useCallback(() => {
		setIsAddingStudent(false);
		setNewStudentLastName("");
		setNewStudentFirstName("");
		setNewStudentGroup("");
	}, []);

	const saveNewStudent = useCallback(() => {
		if (newStudentLastName.trim() && newStudentFirstName.trim()) {
			const newStudent = {
				id: Date.now(),
				name: `${newStudentLastName.trim()} ${newStudentFirstName.trim()}`,
				group: newStudentGroup.trim() || "Не указана",
				isAdmin: false
			};
			setStudents(prev => [newStudent, ...prev]);
			setIsAddingStudent(false);
			setNewStudentLastName("");
			setNewStudentFirstName("");
			setNewStudentGroup("");
		}
	}, [newStudentLastName, newStudentFirstName, newStudentGroup]);

	// Обработчик контекстного меню для студента
	const handleStudentContextMenu = (e, student) => {
		e.preventDefault();
		e.stopPropagation(); // ОСТАНАВЛИВАЕМ ВСПЛЫТИЕ!


		const menuItems = [
			{
				label: "Настройка",
				onClick: () => {


				}
			},
			{
				label: student.isAdmin ? 'Студент' : 'Администратор',
				onClick: () => {

					toggleAdmin(student.id);
				}
			},
			{
				label: "Отсутствие",
				onClick: () => {


				},
				children: [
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
				label: "Удалить",
				onClick: () => {

					deleteStudent(student.id);
				},
				color: "red"
			}
		];

		openContextMenu(e.clientX, e.clientY, menuItems);
	};

	// Обработчик контекстного меню для пустой области
	const handleEmptyContextMenu = (e) => {
		e.preventDefault();

		console.log("Empty area context menu");

		const menuItems = [
			{
				label: "Добавить студента",
				onClick: () => {
					console.log("Menu click - add student");
					startAddingStudent();
				}
			}
		];

		openContextMenu(e.clientX, e.clientY, menuItems);
	};

	return (
		<>
			<InputSuggestionsProvider >
				<ContentView className="marginTop-is-default-padding  AdminPanelNavNew">


					<Layout orientation="vertical" className="no-content-view">

						<Layout className="hide-on-mobile  text__nowrap" space_between={true} marginBottom="30px" align="end">
							<Layout gap="10px">
								<Button noContentView="true" variant="border" borderRadius="capsule"
									onClick={startAddingStudent}
									disabled={isAddingStudent}>
									Добавить студента
								</Button>
								<Button noContentView="true" variant="border" borderRadius="capsule">
									Файл имен
								</Button>
								<Button noContentView="true" variant="border" borderRadius="capsule">
									Подгруппы
								</Button>
							</Layout>

							<Button noContentView="true" variant="border" borderRadius="capsule">
								Приглашения
							</Button>
						</Layout>

						<Layout className="hide-on-desktop " space_between={true} marginBottom="30px">
							<Layout gap="10px">
								<Button icon={<PlusIcon />} variant="border" isFloating="true" gap="0px"
									onClick={startAddingStudent}
									disabled={isAddingStudent}>

								</Button>
								
								<Button icon={<FileIcon />} variant="border" isFloating="true"  gap="0px" >
								
								</Button>

								<Button icon={<UserIcon />} variant="border" isFloating="true" gap="0px">

								</Button>
							</Layout>

							<Button variant="border" borderRadius="capsule" isFloating="true">
								Приглашения
							</Button>
						</Layout>

						<CardView
							className={`AdminPanel__card-view ${isAddingStudent ? 'adding' : ''}`}
							onContextMenu={handleEmptyContextMenu}
							scroll={true}
						>
							{isAddingStudent && (
								<AddStudentCard
									key="add-student"
									lastName={newStudentLastName}
									firstName={newStudentFirstName}
									group={newStudentGroup}
									onLastNameChange={setNewStudentLastName}
									onFirstNameChange={setNewStudentFirstName}
									onGroupChange={setNewStudentGroup}
									onSave={saveNewStudent}
									onCancel={cancelAddingStudent}
								/>
							)}

							{students.map((student) => (
								<CardStandart
									key={student.id}
									title={student.name}
									additionalText={student.group}
									tip={student.isAdmin ? "Администратор" : "Студент"}
									element={student.isAdmin ? <CrownIcon size="small" /> : null}
									dimmedTip={!student.isAdmin}
									colorScheme={student.isAdmin ? "blue" : "default"}
									onContextMenu={(e) => handleStudentContextMenu(e, student)}
									style={{ cursor: 'context-menu' }}
								/>
							))}
						</CardView>
				
							<Layout orientation="vertical" gap = "100px"  marginTop="60px">
								<Layout space_between={true} className="hide-on-mobile text__nowrap">
									<Layout orientation="vertical" gap="15px" className="no-content-view">
										<ConnectableInput id="student" placeholder="Поиск студента" variant="display"
										                  suggestions={[
											                  'Айсин Рамиль',
											                  'Аникина дарья',
											                  'Архипова Полина'
										                  ]}></ConnectableInput>
										
										<SuggestionsContainer activeId="student" scroll="true" />
									</Layout>
									
									<Button variant="border" icon={<SelectIcon />} borderRadius="capsule">
										Выбрать
									</Button>
								</Layout>
								
								<Layout className="hide-on-mobile text__nowrap">
									<Button variant="border" icon={<ArrowLeftIcon />} borderRadius="capsule">
										Назад
									</Button>
								</Layout>
							</Layout>
					
						
					</Layout>

				</ContentView>

				<FloatPanelView gap="30px" className="text__nowrap hide-on-desktop floatKeyboard AdminPanelNavNew__float">
					<Pages pagedView={pagedView}>
						<ContentView orientation="vertical" gap="20px">
							<Layout orientation="vertical" className="no-content-view" gap="15px">
								<Layout orientation="horizontal" gap="15px" space_between={true}>
									<ConnectableInput id="student" placeholder="Поиск студента" variant="display"
										suggestions={[
											'Айсин Рамиль',
											'Аникина дарья', 
											'Архипова Полина'
										]}></ConnectableInput>

									<Button variant="border" icon={<SelectIcon />} borderRadius="capsule" isFloating={true} gap="0px" />
								</Layout>

								<SuggestionsContainer activeId="student" scroll="true" />
							</Layout>

							<AdminKeyboard/>
						</ContentView>
					</Pages>
				</FloatPanelView>
			</InputSuggestionsProvider>
		</>
	);
};