import "./AdminPanelNav.scss";
import { Button } from "../../ui/button/button.jsx";
import { CardStandart } from "../../ui/card/card.jsx";
import { ContentView } from "../../ui/ContentView/ContentView.jsx";
import { AddStudentCard } from "../AddStudentCard/AddStudentCard.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { ArrowLeftIcon, SelectIcon, CrownIcon, PlusIcon, FileIcon, UserIcon } from "../../ui/icons/icons.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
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
		{ id: 1, name: "Айсин Рамиль", group: "1 п/г", isAdmin: false, colorScheme: "default" },
		{ id: 2, name: "Аникина Дарья", group: "1 п/г", isAdmin: false, colorScheme: "default" },
		{ id: 3, name: "Архипова Полина", group: "1 п/г", isAdmin: true, colorScheme: "purple" },
		{ id: 4, name: "Щовель Александр", group: "2 п/г", isAdmin: false, colorScheme: "default" },
		{ id: 5, name: "Конфето Саша", group: "2 п/г", isAdmin: false, colorScheme: "default" }
	]);
	
	const [isAddingStudent, setIsAddingStudent] = useState(false);
	const [newStudentLastName, setNewStudentLastName] = useState("");
	const [newStudentFirstName, setNewStudentFirstName] = useState("");
	const [newStudentGroup, setNewStudentGroup] = useState("");
	const { openContextMenu } = useContextMenu();
	const [selectedStudentId, setSelectedStudentId] = useState(null);
	
	const toggleAdmin = useCallback((studentId) => {
		setStudents(prev =>
			prev.map(student =>
				student.id === studentId ? { ...student, isAdmin: !student.isAdmin, colorScheme: !student.isAdmin ? "purple" : "default" } : student
			)
		);
	}, []);
	
	const deleteStudent = useCallback((studentId) => {
		setStudents(prev => prev.filter(student => student.id !== studentId));
		setSelectedStudentId(null); // ✅ ВАЖНО, чтобы кнопки пропадали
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
				isAdmin: false,
				colorScheme: "default"
			};
			setStudents(prev => [newStudent, ...prev]);
			setIsAddingStudent(false);
			setNewStudentLastName("");
			setNewStudentFirstName("");
			setNewStudentGroup("");
		}
	}, [newStudentLastName, newStudentFirstName, newStudentGroup]);
	
	// Обновление group на выбранное значение из контекстного меню
	const updateStudentGroup = (studentId, newGroupText, color) => {
		setStudents(prev =>
			prev.map(student =>
				student.id === studentId
					? { ...student, group: newGroupText, colorScheme: color || student.colorScheme }
					: student
			)
		);
	};
	
	const handleStudentContextMenu = (e, student) => {
		e.preventDefault();
		e.stopPropagation();
		
		const menuItems = [
			{
				label: "Настройка",
				onClick: () => { /* оставляем пустым */ }
			},
			{
				label: student.isAdmin ? 'Студент' : 'Администратор',
				onClick: () => toggleAdmin(student.id)
			},
			{
				label: "Отсутствие",
				children: [
					{
						label: "Болеет",
						onClick: () => updateStudentGroup(student.id, "Болеет", "blue"),
						color: "blue"
					},
					{
						label: "По документу",
						onClick: () => updateStudentGroup(student.id, "По документу", "purple"),
						color: "purple"
					}
				]
			},
			{
				label: "Удалить",
				onClick: () => deleteStudent(student.id),
				color: "red"
			}
		];
		
		openContextMenu(e.clientX, e.clientY, menuItems);
	};
	
	const handleEmptyContextMenu = (e) => {
		e.preventDefault();
		const menuItems = [
			{
				label: "Добавить студента",
				onClick: startAddingStudent
			}
		];
		openContextMenu(e.clientX, e.clientY, menuItems);
	};
	
	const [searchQuery, setSearchQuery] = useState("");
	
	const filteredStudents = students.filter(s =>
		s.name.toLowerCase().includes(searchQuery.toLowerCase())
	);
	
	const selectedStudent = students.find(s => s.id === selectedStudentId);
	

	
	return (
		<InputSuggestionsProvider>
			<ContentView className="marginTop-is-default-padding AdminPanelNavNew">
				<Layout orientation="vertical" className="no-content-view">
					
					{/* Верхние кнопки */}
					<Layout className="hide-on-mobile text__nowrap" space_between={true} marginBottom="30px" align="end">
						<Layout gap="10px">
							<Button noContentView variant="border" borderRadius="capsule"
							        onClick={startAddingStudent} disabled={isAddingStudent}>
								Добавить студента
							</Button>
							<Button noContentView variant="border" borderRadius="capsule">
								Файл имен
							</Button>
							<Button noContentView variant="border" borderRadius="capsule">
								Подгруппы
							</Button>
						</Layout>
						<Button noContentView variant="border" borderRadius="capsule">
							Приглашения
						</Button>
					</Layout>
					
					{/* Поиск студента */}
					<Layout orientation="vertical" gap="15px" className="hide-on-mobile no-content-view" marginBottom="20px">
						<ConnectableInput
							id="student"
							placeholder="Поиск студента"
							variant="display"
							value={searchQuery}
							onChange={e => setSearchQuery(e.target.value)}
							suggestions={students.map(s => s.name)}
						/>
						<SuggestionsContainer activeId="student" scroll="true" />
					</Layout>
					
					{/* Список студентов */}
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
						
						{filteredStudents.map(student => (
							<CardStandart
								key={student.id}
								title={student.name}
								additionalText={student.group}
								tip={student.isAdmin ? "Администратор" : "Студент"}
								element={student.isAdmin ? <CrownIcon size="small" /> : null}
								dimmedTip={!student.isAdmin}
								colorScheme={student.colorScheme}
								shake={selectedStudentId === student.id}
								onContextMenu={(e) => handleStudentContextMenu(e, student)}
								onClick={() => setSelectedStudentId(student.id)}
							
								style={{ cursor: "context-menu" }}
							/>
						))}
					</CardView>
				
				</Layout>
				
				{/* FloatPanel для мобильных */}
				<FloatPanelView gap="30px" className="text__nowrap hide-on-desktop floatKeyboard AdminPanelNavNew__float">
					<Pages pagedView={pagedView}>
						<ContentView orientation="vertical" gap="20px">
							<Layout orientation="vertical" className="no-content-view" gap="15px">
								<Layout orientation="horizontal" gap="15px" space_between={true}>
									<ConnectableInput
										id="student"
										placeholder="Поиск студента"
										variant="display"
										suggestions={students.map(s => s.name)}
										value={searchQuery}
										onChange={e => setSearchQuery(e.target.value)}
									/>
									<Button variant="border" icon={<SelectIcon />} borderRadius="capsule" isFloating gap="0px" />
								</Layout>
								<SuggestionsContainer activeId="student" scroll="true" />
							</Layout>
							<AdminKeyboard  selectedStudent={selectedStudent}
							                toggleAdmin={toggleAdmin}
							                updateStudentGroup={updateStudentGroup}
							                deleteStudent={deleteStudent}/>
						</ContentView>
					</Pages>
				</FloatPanelView>
			</ContentView>
		</InputSuggestionsProvider>
	);
};
