import { useState, useCallback } from "react";
import { ModalRoot } from "../components/Modals/ModalRoot/ModalRoot.jsx";
import { useContextMenu } from "../components/ui/ContextMenu/ContextMenuProvider.jsx";
import { InputSuggestionsProvider } from "../components/ui/InputConnected/InputConnectedContext.jsx";
import { usePagedView } from "../components/ui/PageView/PageView.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { useModal } from "../components/Modals/hookUseModal/hookUseModal.jsx";

import AdminControls from "../components/AdminPanel/AdminControls.jsx";
import AdminList from "../components/AdminPanel/AdminList.jsx";
import AdminFloatPanel from "../components/AdminPanel/AdminFloatPanel.jsx";

import StudentSettingsModal from "../components/Modals/StudentSettingsModal/StudentSettingdModal.jsx";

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
} from "../components/AdminPanel/handlers.js";

export const AdminPanel = () => {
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
	const [newStudentLastName, setNewStudentLastName] = useState("");
	const [newStudentFirstName, setNewStudentFirstName] = useState("");
	const [newStudentGroup, setNewStudentGroup] = useState("");
	const { openContextMenu } = useContextMenu();
	const [selectedStudentId, setSelectedStudentId] = useState(null);
	
	// Handlers
	const toggleAdmin = createToggleAdmin(setStudents);
	const deleteStudent = createDeleteStudent(setStudents, setSelectedStudentId);
	const startAddingStudent = createStartAddingStudent(setIsAddingStudent, setNewStudentLastName, setNewStudentFirstName, setNewStudentGroup);
	const cancelAddingStudent = createCancelAddingStudent(setIsAddingStudent, setNewStudentLastName, setNewStudentFirstName, setNewStudentGroup);
	const saveNewStudent = createSaveNewStudent(setStudents, setIsAddingStudent, setNewStudentLastName, setNewStudentFirstName, setNewStudentGroup);
	const updateStudentStatus = createUpdateStudentStatus(setStudents);
	
	// Сохраняем изменения из модалки
	const handleSaveStudent = (id, { subgroup, isAdmin, status }) => {
		setStudents(prev =>
			prev.map(s =>
				s.id === id
					? {
						...s,
						subgroup,
						group: subgroup === 0 ? "1 п/г" : "2 п/г",
						isAdmin,
						status,
						colorScheme:
							status === "Болеет"
								? "blue"
								: status === "По документу"
									? "purple"
									: isAdmin
										? "purple"
										: "default"
					}
					: s
			)
		);
	};

	
	
	
	const handleStudentContextMenu = createHandleStudentContextMenu(
		openContextMenu,
		openModal,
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
			<ContentView className="marginTop-is-default-padding AdminPanelNavNew">
				<Layout orientation="vertical" className="no-content-view">
					<AdminControls
						isAddingStudent={isAddingStudent}
						startAddingStudent={startAddingStudent}
						searchQuery={searchQuery}
						setSearchQuery={setSearchQuery}
						students={students}
					/>
					<AdminList
						isAddingStudent={isAddingStudent}
						newStudentLastName={newStudentLastName}
						newStudentFirstName={newStudentFirstName}
						newStudentGroup={newStudentGroup}
						onLastChange={setNewStudentLastName}
						onFirstChange={setNewStudentFirstName}
						onGroupChange={setNewStudentGroup}
						onSaveNew={() => saveNewStudent(newStudentLastName, newStudentFirstName, newStudentGroup)}
						onCancelNew={cancelAddingStudent}
						filteredStudents={filteredStudents}
						selectedStudentId={selectedStudentId}
						onSelectStudent={setSelectedStudentId}
						onStudentContextMenu={handleStudentContextMenu}
						onEmptyContextMenu={handleEmptyContextMenu}
					/>
				</Layout>
				
				{/* Модалка */}
				<ModalRoot activeModal={activeModal} modalProps={modalProps} closeModal={closeModal}>
					{activeModal === "studentSettings" && modalProps?.student && (
						<StudentSettingsModal
							open
							onClose={closeModal}
							student={students.find(s => s.id === modalProps.student.id)}
							onSave={handleSaveStudent}
						/>
					)}
				</ModalRoot>
				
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
