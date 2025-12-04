
import { useState } from "react";
import { useContextMenu } from "../components/ui/ContextMenu/ContextMenuProvider.jsx";
import { InputSuggestionsProvider } from "../components/ui/InputConnected/InputConnectedContext.jsx";
import { usePagedView } from "../components/ui/PageView/PageView.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";

import AdminControls from "../components/AdminPanel/AdminControls.jsx";
import AdminList from "../components/AdminPanel/AdminList.jsx";
import AdminFloatPanel from "../components/AdminPanel/AdminFloatPanel.jsx";
import {
	createToggleAdmin,
	createDeleteStudent,
	createStartAddingStudent,
	createCancelAddingStudent,
	createSaveNewStudent,
	createUpdateStudentGroup,
	createHandleStudentContextMenu,
	createHandleEmptyContextMenu,
	computeFilteredStudents
} from "../components/AdminPanel/handlers.js";
import "../components/AdminPanel/AdminPanelNav.scss"

export const AdminPanel = () => {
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

	// handlers created from factories
	const toggleAdmin = createToggleAdmin(setStudents);
	const deleteStudent = createDeleteStudent(setStudents, setSelectedStudentId);
	const startAddingStudent = createStartAddingStudent(setIsAddingStudent, setNewStudentLastName, setNewStudentFirstName, setNewStudentGroup);
	const cancelAddingStudent = createCancelAddingStudent(setIsAddingStudent, setNewStudentLastName, setNewStudentFirstName, setNewStudentGroup);
	const saveNewStudent = createSaveNewStudent(setStudents, setIsAddingStudent, setNewStudentLastName, setNewStudentFirstName, setNewStudentGroup);
	const updateStudentGroup = createUpdateStudentGroup(setStudents);
	const handleStudentContextMenu = createHandleStudentContextMenu(openContextMenu, toggleAdmin, updateStudentGroup, deleteStudent);
	const handleEmptyContextMenu = createHandleEmptyContextMenu(openContextMenu, startAddingStudent);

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
				
				<AdminFloatPanel
					pagedView={pagedView}
					students={students}
					searchQuery={searchQuery}
					setSearchQuery={setSearchQuery}
					selectedStudent={selectedStudent}
					toggleAdmin={toggleAdmin}
					updateStudentGroup={updateStudentGroup}
					deleteStudent={deleteStudent}
				/>
			</ContentView>
		</InputSuggestionsProvider>
	);
}
