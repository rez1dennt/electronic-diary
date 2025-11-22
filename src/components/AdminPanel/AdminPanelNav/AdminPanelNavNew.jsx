import "./AdminPanelNav.scss";
import {Button} from "../../ui/button/button.jsx";
import {CardStandart} from "../../ui/card/card.jsx";
import {ContentView} from "../../ui/ContentView/ContentView.jsx";
import {AddStudentCard} from "../AddStudentCard/AddStudentCard.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {ArrowLeftIcon, SelectIcon, CrownIcon} from "../../ui/icons/icons.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Text} from "../../ui/text/text.jsx";
import {useState, useCallback} from "react";
import {useContextMenu} from "../../ui/ContextMenu/ContextMenuProvider.jsx";

export const AdminPanelNavNew = () => {
	const [students, setStudents] = useState([
		{id: 1, name: "Айсин Рамиль", group: "1 п/г", isAdmin: false},
		{id: 2, name: "Айсин Рамиль", group: "1 п/г", isAdmin: false},
		{id: 3, name: "Архипова Полина", group: "1 п/г", isAdmin: true},
		{id: 4, name: "Айсин Рамиль", group: "1 п/г", isAdmin: false},
		{id: 5, name: "Айсин Рамиль", group: "1 п/г", isAdmin: false}
	]);
	
	const [isAddingStudent, setIsAddingStudent] = useState(false);
	const [newStudentLastName, setNewStudentLastName] = useState("");
	const [newStudentFirstName, setNewStudentFirstName] = useState("");
	const [newStudentGroup, setNewStudentGroup] = useState("");
	
	const {openContextMenu} = useContextMenu();
	
	const toggleAdmin = useCallback((studentId) => {
		console.log("Toggle admin for:", studentId);
		setStudents(prev => prev.map(student =>
			student.id === studentId ? {...student, isAdmin: !student.isAdmin} : student
		));
	}, []);
	
	const deleteStudent = useCallback((studentId) => {
		console.log("Delete student:", studentId);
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
		
		console.log("Student context menu:", student.name);
		
		const menuItems = [
			{
				label: "Настрйока",
				onClick: () => {
					console.log("Menu click - toggle admin:", student.id);
					toggleAdmin(student.id);
				}
			},
			{
				label: student.isAdmin ? 'Студент' : 'Администатор',
				onClick: () => {
					console.log("Menu click - toggle admin:", student.id);
					toggleAdmin(student.id);
				}
			},
			{
				label: "Отсуствие",
				onClick: () => {
					console.log("Menu click - toggle admin:", student.id);
					toggleAdmin(student.id);
				},
				children: [
					{
						label: "Болеет",
						onClick: () => {
							console.log("Menu click - toggle admin:", student.id);
						},
						color: "blue"
					},
					{
						label: "По документу",
						onClick: () => {
							console.log("Menu click - toggle admin:", student.id);
						},
						color: "purple"
					}
				]
			},
			{
				label: "Удалить",
				onClick: () => {
					console.log("Menu click - delete:", student.id);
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
		<ContentView>
			
			
			<Layout orientation="vertical" >
				
				
				<Layout space_between marginBottom="60px" className="AdminPanel__Nav" >
					<Layout gap="10px" className="AdminPanel__Nav__item" >
						<Button
							variant="glass"
							onClick={startAddingStudent}
							disabled={isAddingStudent}
						>
							Добавить студента
						</Button>
						<Button
							variant="glass"
							disabled={isAddingStudent}
						>
							Файл имен
						</Button>
					</Layout>
					<Button variant="glass" disabled={isAddingStudent}>
						Приглашения
					</Button>
				</Layout>
				
				<CardView
					className={`AdminPanel__card-view ${isAddingStudent ? 'adding' : ''}`}
					onContextMenu={handleEmptyContextMenu}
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
							element={student.isAdmin ? <CrownIcon size="small"/> : null}
							dimmedTip={!student.isAdmin}
							colorScheme={student.isAdmin ? "blue" : "default"}
							onContextMenu={(e) => handleStudentContextMenu(e, student)}
							style={{cursor: 'context-menu'}}
						/>
					))}
				</CardView>
				
				<div className="AdminPanel__bottom">
					<Button className="AdminPanel__button" icon={<SelectIcon/>} variant="transparent">Выбрать</Button>
				</div>
				
				<Layout className="AdminPanel__back">
					<Button variant="transparent" icon={<ArrowLeftIcon/>}>
						Назад
					</Button>
				</Layout>
			</Layout>
		
		</ContentView>
	);
};