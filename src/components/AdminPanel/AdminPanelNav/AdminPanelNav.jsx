import "./AdminPanelNav.scss";
import { Button } from "../../ui/button/button.jsx";
import { StudentCard } from "../StudentCard/StudentCard.jsx";
import { AddStudentCard } from "../AddStudentCard/AddStudentCard.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { ArrowLeftIcon } from "../../ui/icons/icons.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { useState, useCallback } from "react";

export const AdminPanelNav = () => {
	const [students, setStudents] = useState([
		{
			id: 1,
			name: "Айсин Рамиль",
			group: "1 п/г",
			isAdmin: false
		},
		{
			id: 2,
			name: "Айсин Рамиль",
			group: "1 п/г",
			isAdmin: false
		},
		{
			id: 3,
			name: "Архипова Полина",
			group: "1 п/г",
			isAdmin: false
		},
		{
			id: 4,
			name: "Айсин Рамиль",
			group: "1 п/г",
			isAdmin: false
		}
	]);
	
	// Состояние режима добавления
	const [isAddingStudent, setIsAddingStudent] = useState(false);
	const [newStudentLastName, setNewStudentLastName] = useState("");
	const [newStudentFirstName, setNewStudentFirstName] = useState("");
	const [newStudentGroup, setNewStudentGroup] = useState("");
	
	const toggleAdmin = useCallback((studentId) => {
		setStudents(prev => prev.map(student =>
			student.id === studentId
				? { ...student, isAdmin: !student.isAdmin }
				: student
		));
	}, []);
	
	const deleteStudent = useCallback((studentId) => {
		setStudents(prev => prev.filter(student => student.id !== studentId));
	}, []);
	
	// Функции для добавления студента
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
	}, []);
	
	const saveNewStudent = useCallback(() => {
		if (newStudentLastName.trim() && newStudentFirstName.trim()) {
			const newStudent = {
				id: Date.now(),
				name: `${newStudentLastName.trim()} ${newStudentFirstName.trim()}`,
				group: newStudentGroup,
				isAdmin: false
			};
			setStudents(prev => [newStudent, ...prev]);
			setIsAddingStudent(false);
			setNewStudentLastName("");
			setNewStudentFirstName("");
		}
	}, [newStudentLastName, newStudentFirstName, newStudentGroup]);
	
	return (
		<div className="AdminPanel">
			<div className="container">
				<div className="AdminPanel__content">
					{/* Верхняя панель с кнопками */}
					<Layout space_between={true} marginBottom = "60px"  >
						<Layout gap="10px">
							<Button
								variant="glass"
								onClick={startAddingStudent}
								disabled={isAddingStudent}
								
							>
								Добавить студента
							</Button>
							<Button
								variant="glass"
								className={isAddingStudent ? 'dimmed' : ''}
								disabled={isAddingStudent}
							>
								Файл имен
							</Button>
						</Layout>
						<Button
							variant="glass"
							className={isAddingStudent ? 'dimmed' : ''}
							disabled={isAddingStudent}
						>
							Приглашения
						</Button>
					</Layout>
					
					{/* Список карточек студентов */}
					<CardView className={`AdminPanel__card-view ${isAddingStudent ? 'AdminPanel__card-view--adding' : ''}`}>
						{/* Карточка для добавления нового студента */}
						{isAddingStudent && (
							<AddStudentCard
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
						
						{/* Существующие студенты */}
						{students.map((student) => (
							<StudentCard
								key={student.id}
								student={student}
								onToggleAdmin={toggleAdmin}
								onDelete={deleteStudent}
								dimmed={isAddingStudent}
							/>
						))}
					</CardView>
					
					{/* Нижняя панель */}
					<div className="AdminPanel__bottom">
						<Button variant="transparent">Выбрать</Button>
					</div>
					
					{/* Кнопка назад */}
					<Layout className="AdminPanel__back">
						<Button variant="transparent" icon={<ArrowLeftIcon/>}>
							Назад
						</Button>
					</Layout>
				</div>
			</div>
		</div>
	);
};