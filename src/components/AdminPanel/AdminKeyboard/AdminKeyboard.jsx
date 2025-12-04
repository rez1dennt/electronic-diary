import { VirtualKeyboardView } from "../../ui/VirtualKeyboardView/VirtualKeyboardView"
import { Layout } from "../../ui/layout/layout"
import { Button } from "../../ui/button/button"

export const AdminKeyboard = ({
	                              className,
	                              selectedStudent,
	                              toggleAdmin,
	                              updateStudentGroup,
	                              deleteStudent,
	                              ...props
                              }) => {
	
	// Если студент не выбран — показывать пустую клавиатуру
	if (!selectedStudent) return null;
	
	// Обёртка для безопасного вызова функций
	const safeToggleAdmin = () => {
		if (selectedStudent?.id) toggleAdmin(selectedStudent.id);
	};
	
	const safeUpdateGroup = (group, color) => {
		if (selectedStudent?.id) updateStudentGroup(selectedStudent.id, group, color);
	};
	
	const safeDelete = () => {
		if (selectedStudent?.id) deleteStudent(selectedStudent.id);
	};
	
	return (
		<VirtualKeyboardView className={className} {...props}>
			
			<Layout className="no-content-view">
				<Button variant="keyboard" onClick={safeToggleAdmin}>
					{selectedStudent?.isAdmin ? "Студент" : "Администратор"}
				</Button>
				
				<Button variant="keyboard" onClick={() => safeUpdateGroup("Болеет", "blue")}>
					Болеет
				</Button>
			</Layout>
			
			<Layout className="no-content-view">
				<Button variant="keyboard" color="var(--color-red)" onClick={safeDelete}>
					Удалить
				</Button>
				
				<Button variant="keyboard" onClick={() => safeUpdateGroup("По документу", "purple")}>
					По документу
				</Button>
			</Layout>
		
		</VirtualKeyboardView>
	);
};
