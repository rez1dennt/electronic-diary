export const createToggleAdmin = (setStudents) => (studentId) => {
	setStudents(prev =>
		prev.map(student =>
			student.id === studentId
				? {
					...student,
					isAdmin: !student.isAdmin,
					colorScheme: !student.isAdmin ? 'purple' : student.status === 'Болеет' ? 'blue' : student.status === 'По документу' ? 'purple' : 'default'
				}
				: student
		)
	);
};

export const createDeleteStudent = (setStudents, setSelectedStudentId) => (studentId) => {
	setStudents(prev => prev.filter(s => s.id !== studentId));
	setSelectedStudentId(null);
};

export const createStartAddingStudent = (setIsAddingStudent, setLast, setFirst, setGroup) => () => {
	setIsAddingStudent(true);
	setLast('');
	setFirst('');
	setGroup('');
};

export const createCancelAddingStudent = (setIsAddingStudent, setLast, setFirst, setGroup) => () => {
	setIsAddingStudent(false);
	setLast('');
	setFirst('');
	setGroup('');
};

export const createSaveNewStudent = (setStudents, setIsAddingStudent, setLast, setFirst, setGroup) => (lastName, firstName, group) => {
	if (lastName.trim() && firstName.trim()) {
		const newStudent = {
			id: Date.now(),
			name: `${lastName.trim()} ${firstName.trim()}`,
			group: group.trim() || 'Не указана',
			isAdmin: false,
			status: '',
			colorScheme: 'default'
		};
		setStudents(prev => [newStudent, ...prev]);
		setIsAddingStudent(false);
		setLast('');
		setFirst('');
		setGroup('');
	}
};

export const createUpdateStudentStatus = (setStudents) => (studentId, status) => {
	setStudents(prev =>
		prev.map(student =>
			student.id === studentId
				? {
					...student,
					status,
					colorScheme:
						status === 'Болеет'
							? 'blue'
							: status === 'По документу'
								? 'purple'
								: student.isAdmin
									? 'purple'
									: 'default'
				}
				: student
		)
	);
};

export const createHandleStudentContextMenu = (
	openContextMenu,
	openModal,
	handleSaveStudent,
	toggleAdmin,
	updateStudentStatus,
	deleteStudent
) => (e, student) => {
	e.preventDefault();
	e.stopPropagation();
	
	const menuItems = [
		{
			label: 'Настройка',
			onClick: () =>
				openModal("studentSettings", {
					student,
					onSave: handleSaveStudent
				})
		},
		{
			label: student.isAdmin ? 'Студент' : 'Администратор',
			onClick: () => toggleAdmin(student.id)
		},
		{
			label: 'Отсутствие',
			children: [
				{ label: 'Болеет', onClick: () => updateStudentStatus(student.id, 'Болеет') },
				{ label: 'По документу', onClick: () => updateStudentStatus(student.id, 'По документу') }
			]
		},
		{ label: 'Удалить', onClick: () => deleteStudent(student.id), color: 'red' }
	];
	
	openContextMenu(e.clientX, e.clientY, menuItems);
};

export const createHandleEmptyContextMenu = (openContextMenu, startAddingStudent, selectedStudentId, updateStudentStatus) => (e) => {
	e.preventDefault();
	
	openContextMenu({
		x: e.clientX,
		y: e.clientY,
		items: [
			{
				label: "➕ Добавить студента",
				onClick: () => startAddingStudent()
			},
			...(selectedStudentId
				? [
					{
						label: "Болеет",
						onClick: () => updateStudentStatus(selectedStudentId, 'Болеет')
					},
					{
						label: "По документу",
						onClick: () => updateStudentStatus(selectedStudentId, 'По документу')
					}
				]
				: [])
		]
	});
};

export const computeFilteredStudents = (students, query) => (
	students.filter(s => s.name.toLowerCase().includes((query || '').toLowerCase()))
);
