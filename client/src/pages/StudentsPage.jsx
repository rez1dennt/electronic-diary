import { useState } from "react";
import { ModalRoot } from "../components/Modals/ModalRoot/ModalRoot.jsx";
import { useContextMenu } from "../hook/useContextMenu.jsx";
import { InputSuggestionsProvider } from "../context/InputSuggestionsContext.jsx";
import { usePagedView } from "../components/ui/PageView/PageView.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { useModal } from "../components/Modals/hookUseModal/hookUseModal.jsx";

import AdminControls from "../components/StudentsPage/AdminControls.jsx";
import AdminList from "../components/StudentsPage/AdminList.jsx";
import AdminFloatPanel from "../components/StudentsPage/AdminFloatPanel.jsx";

import {Button} from '../components/ui/button/button.jsx';

import {FileIcon, PlusIcon, UserIcon} from "../components/ui/icons/icons.jsx";

import {
	createToggleAdmin,
	createDeleteStudent,
	createStartAddingStudent,
	createCancelAddingStudent,
	createSaveNewStudent,
	createUpdateStudentStatus,
	createHandleStudentContextMenu,
	createHandleEmptyContextMenu,
	computeFilteredStudents
} from "../components/StudentsPage/handlers.js";

export const StudentsPage = () => {
	const { activeModal, modalProps, openModal, closeModal } = useModal();
	const pagedView = usePagedView(1);
	
	const [students, setStudents] = useState([
		{ id: 1, name: "Айсин Рамиль", subgroup: 0, group: "1 п/г", status: "", isAdmin: false, colorScheme: "default" },
		{ id: 2, name: "Аникина Дарья", subgroup: 0, group: "1 п/г", status: "", isAdmin: false, colorScheme: "default" },
		{ id: 3, name: "Архипова Полина", subgroup: 0, group: "1 п/г", status: "", isAdmin: true, colorScheme: "purple" },
		{ id: 4, name: "Щовель Александр", subgroup: 1, group: "2 п/г", status: "", isAdmin: false, colorScheme: "default" },
		{ id: 5, name: "Конфето Саша", subgroup: 1, group: "2 п/г", status: "", isAdmin: false, colorScheme: "default" }
	]);
	
	const [isAddingStudent, setIsAddingStudent] = useState(false);
	const [newStudentFullName, setNewStudentFullName] = useState("");
	const [newStudentGroup, setNewStudentGroup] = useState("1 п/г");
	
	const { openContextMenu } = useContextMenu();
	const [selectedStudentId, setSelectedStudentId] = useState(null);
	
	// Handlers
	const toggleAdmin = createToggleAdmin(setStudents);
	const deleteStudent = createDeleteStudent(setStudents, setSelectedStudentId);
	const startAddingStudent = createStartAddingStudent(setIsAddingStudent, setNewStudentFullName, setNewStudentGroup);
	const cancelAddingStudent = createCancelAddingStudent(setIsAddingStudent, setNewStudentFullName, setNewStudentGroup);
	const saveNewStudent = createSaveNewStudent(setStudents, setIsAddingStudent, setNewStudentFullName, setNewStudentGroup);
	const updateStudentStatus = createUpdateStudentStatus(setStudents);
	
	const handleSaveStudent = (id, { subgroup, isAdmin, status }) => {
		setStudents(prev =>
			prev.map(student =>
				student.id === id
					? {
						...student,
						subgroup,
						group: subgroup === 0 ? "1 п/г" : "2 п/г",
						isAdmin,
						status,
						colorScheme: status === "Болеет" ? "blue" : status === "По документу" ? "purple" : isAdmin ? "purple" : "default"
					}
					: student
			)
		);
	};
	
	const handleStudentContextMenu = createHandleStudentContextMenu(
		openContextMenu,
		openModal,
		handleSaveStudent,
		toggleAdmin,
		updateStudentStatus,
		deleteStudent
	);
	
	const handleEmptyContextMenu = createHandleEmptyContextMenu(openContextMenu, startAddingStudent, selectedStudentId, updateStudentStatus);
	
	const [searchQuery, setSearchQuery] = useState("");
	const filteredStudents = computeFilteredStudents(students, searchQuery);
	const selectedStudent = students.find(s => s.id === selectedStudentId);
	
	return (
		<InputSuggestionsProvider>
			<ContentView gap = "30px" orientation="vertical" className="marginTop-is-default-padding AdminPanelNavNew" isPage={true}
			
			editBar ={<>
				<Button variant="borderBlur" borderRadius="capsule"
						onClick={() => openModal("inviteModalFirst")}
						disabled={isAddingStudent}>
					Приглашения
				</Button>
			</>}

			toolsBar={<>
				<Button variant="borderBlur" borderRadius="capsule"
						onClick={startAddingStudent}
						disabled={isAddingStudent}
						icon={<PlusIcon/>}>
					Добавить
				</Button>

				<Button variant="borderBlur" borderRadius="capsule"
						onClick={() => openModal("fileName")}
						disabled={isAddingStudent}
						icon={<FileIcon/>}>
					Имена группы
				</Button>

				<Button variant="borderBlur" borderRadius="capsule"
						onClick={startAddingStudent}
						disabled={isAddingStudent}
						icon={<UserIcon/>}>
					Подгруппы
				</Button>
			</>}
			>
				<Layout className="no-content-view" orientation="vertical">
					<AdminList
						isAddingStudent={isAddingStudent}
						newStudentFullName={newStudentFullName}
						onFullNameChange={setNewStudentFullName}
						newStudentGroup={newStudentGroup}
						onGroupChange={setNewStudentGroup}
						onSaveNew={() => saveNewStudent(newStudentFullName, newStudentGroup)}
						onCancelNew={cancelAddingStudent}
						filteredStudents={filteredStudents}
						selectedStudentId={selectedStudentId}
						onSelectStudent={setSelectedStudentId}
						onStudentContextMenu={handleStudentContextMenu}
						onEmptyContextMenu={handleEmptyContextMenu}
					/>
					
				</Layout>
			
				<ModalRoot
					activeModal={activeModal}
					modalProps={modalProps}
					closeModal={closeModal}
				/>
				
				<AdminFloatPanel
					pagedView={pagedView}
					students={students}
					searchQuery={searchQuery}
					setSearchQuery={setSearchQuery}
					selectedStudent={selectedStudent}
					toggleAdmin={toggleAdmin}
					updateStudentGroup={updateStudentStatus}
					deleteStudent={deleteStudent}
				/>
			</ContentView>
		</InputSuggestionsProvider>
	);
};
