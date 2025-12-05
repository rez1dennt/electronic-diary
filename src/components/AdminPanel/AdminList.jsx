import {CardView} from '../ui/cardView/cardView.jsx';
import {CardStandart} from '../ui/card/card.jsx';
import {CrownIcon} from '../ui/icons/icons.jsx';
import {Text} from "../ui/text/text.jsx";
import {AddStudentCard} from './AddStudentCard/AddStudentCard.jsx';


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
		<CardView className={`AdminPanel__card-view ${isAddingStudent ? 'adding' : ''}`} onContextMenu={onEmptyContextMenu}
		          scroll={true}>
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
					additionalText={
						<Text variant="caption">
							{student.status || student.group}
						</Text>
					}
					tip={student.isAdmin ? "Администратор" : "Студент"}
					element={student.isAdmin ? <CrownIcon size="small"/> : null}
					dimmedTip={!student.isAdmin}
					colorScheme={student.colorScheme}
					shake={selectedStudentId === student.id}
					onContextMenu={(e) => {
						e.stopPropagation();
						onStudentContextMenu(e, student);
					}}
					onClick={() => onSelectStudent(student.id)}
					style={{cursor: "context-menu"}}
				/>
			))}
		</CardView>
	);
};

export default AdminList;
