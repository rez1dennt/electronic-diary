import { memo } from "react";
import { CardWithDropdown } from "../CardWithDropdown/CardWithDropdown.jsx";
import { CrownIcon, CheckIcon, SettingsIcon, UserIcon, TrashIcon } from "../../ui/icons/icons.jsx";

export const StudentCard = memo(({
	                                 student,
	                                 onToggleAdmin,
	                                 onDelete,
	                                 dimmed = false
                                 }) => {
	const { id, name, group, isAdmin } = student;
	
	
	const getStudentIcon = () => {

		if (isAdmin) {
			return <CrownIcon  size="small" />;
		}
		return null;
	};
	
	const dropdownItems = [
		{
			label: "Настройка",
			icon: <SettingsIcon size="small" />,
			onClick: () => console.log("Настройка студента:", name)
		},
		{
			label: isAdmin ? "Снять администратора" : "Назначить администратором",
			icon: <UserIcon size="small" />,
			onClick: () => onToggleAdmin(id)
		},
		{
			label: "Отсутствие",
			icon: <TrashIcon size="small" />,
			onClick: () => console.log("Отметить отсутствие:", name)
		},
		{
			label: "Удалить",
			icon: <TrashIcon size="small" />,
			onClick: () => onDelete(id)
		}
	];
	
	return (
		<CardWithDropdown
			key={`${student.id}-${student.isAdmin}`}
			title={name}
			children={group}
			dropdownItems={dropdownItems}
			icon={getStudentIcon()}
			studentData={student}
			dimmed={dimmed}
			disabled={dimmed}
		/>
	);
});

StudentCard.displayName = 'StudentCard';