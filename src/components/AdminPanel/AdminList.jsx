
import { CardView } from '../ui/cardView/cardView.jsx';
import { CardStandart } from '../ui/card/card.jsx';
import { CrownIcon } from '../ui/icons/icons.jsx';
import {AddStudentCard} from '../AdminPanel/AddStudentCard/AddStudentCard.jsx';

const AdminList = ({
  isAddingStudent,
  newStudentLastName,
  newStudentFirstName,
  newStudentGroup,
  onLastChange,
  onFirstChange,
  onGroupChange,
  onSaveNew,
  onCancelNew,
  filteredStudents,
  selectedStudentId,
  onSelectStudent,
  onStudentContextMenu,
  onEmptyContextMenu
}) => {
  return (
    <CardView className={`AdminPanel__card-view ${isAddingStudent ? 'adding' : ''}`} onContextMenu={onEmptyContextMenu} scroll={true}>
      {isAddingStudent && (
        <AddStudentCard
          key="add-student"
          lastName={newStudentLastName}
          firstName={newStudentFirstName}
          group={newStudentGroup}
          onLastNameChange={onLastChange}
          onFirstNameChange={onFirstChange}
          onGroupChange={onGroupChange}
          onSave={onSaveNew}
          onCancel={onCancelNew}
        />
      )}

      {filteredStudents.map(student => (
        <CardStandart
          key={student.id}
          title={student.name}
          additionalText={student.group}
          tip={student.isAdmin ? 'Администратор' : 'Студент'}
          element={student.isAdmin ? <CrownIcon size="small" /> : null}
          dimmedTip={!student.isAdmin}
          colorScheme={student.colorScheme}
          shake={selectedStudentId === student.id}
          onContextMenu={(e) => onStudentContextMenu(e, student)}
          onClick={() => onSelectStudent(student.id)}
          style={{ cursor: 'context-menu' }}
        />
      ))}
    </CardView>
  );
};

export default AdminList;
