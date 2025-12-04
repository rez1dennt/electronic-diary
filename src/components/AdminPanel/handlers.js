export const createToggleAdmin = (setStudents) => (studentId) => {
  setStudents(prev =>
    prev.map(student =>
      student.id === studentId ? { ...student, isAdmin: !student.isAdmin, colorScheme: !student.isAdmin ? 'purple' : 'default' } : student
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
      colorScheme: 'default'
    };
    setStudents(prev => [newStudent, ...prev]);
    setIsAddingStudent(false);
    setLast('');
    setFirst('');
    setGroup('');
  }
};

export const createUpdateStudentGroup = (setStudents) => (studentId, newGroupText, color) => {
  setStudents(prev =>
    prev.map(student =>
      student.id === studentId ? { ...student, group: newGroupText, colorScheme: color || student.colorScheme } : student
    )
  );
};

export const createHandleStudentContextMenu = (openContextMenu, toggleAdmin, updateStudentGroup, deleteStudent) => (e, student) => {
  e.preventDefault();
  e.stopPropagation();

  const menuItems = [
    { label: 'Настройка', onClick: () => {} },
    { label: student.isAdmin ? 'Студент' : 'Администратор', onClick: () => toggleAdmin(student.id) },
    {
      label: 'Отсутствие',
      children: [
        { label: 'Болеет', onClick: () => updateStudentGroup(student.id, 'Болеет', 'blue'), color: 'blue' },
        { label: 'По документу', onClick: () => updateStudentGroup(student.id, 'По документу', 'purple'), color: 'purple' }
      ]
    },
    { label: 'Удалить', onClick: () => deleteStudent(student.id), color: 'red' }
  ];

  openContextMenu(e.clientX, e.clientY, menuItems);
};

export const createHandleEmptyContextMenu = (openContextMenu, startAddingStudent) => (e) => {
  e.preventDefault();
  const menuItems = [ { label: 'Добавить студента', onClick: startAddingStudent } ];
  openContextMenu(e.clientX, e.clientY, menuItems);
};

export const computeFilteredStudents = (students, query) => (
  students.filter(s => s.name.toLowerCase().includes((query || '').toLowerCase()))
);
