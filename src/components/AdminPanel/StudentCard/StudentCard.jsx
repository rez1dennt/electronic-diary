import { memo } from "react";
import { CardWithDropdown } from "../CardWithDropdown/CardWithDropdown.jsx";
import { CrownIcon, SettingsIcon, UserIcon, TrashIcon } from "../../ui/icons/icons.jsx";

export const StudentCard = memo(({
	                                 student,
	                                 onToggleAdmin,
	                                 onDelete,
	                                 dimmed = false,
	                                 active = false,
	                                 onClick,
	                                 id
                                 }) => {
	const { name, group, isAdmin } = student;
	
	const dropdownItems = [
		{
			label: "Настройка",
			icon: <SettingsIcon size="small" />,
			onClick: () => console.log("Настройка студента:", name)
		},
		{
			label: isAdmin ? "Снять администратора" : "Назначить администратором",
			icon: <UserIcon size="small" />,
			onClick: () => onToggleAdmin(student.id)
		},
		{
			label: "Отметить отсутствие",
			icon: <TrashIcon size="small" />,
			onClick: () => console.log("Отметить отсутствие:", name)
		},
		{
			label: "Удалить",
			icon: <TrashIcon size="small" />,
			onClick: () => onDelete(student.id)
		}
	];
	
	return (
		<CardWithDropdown
			title={name}
			additionalText={group}
			dropdownItems={dropdownItems}
			icon={isAdmin ? <CrownIcon size="small" /> : null}
			studentData={student}
			dimmed={dimmed}
			disabled={dimmed}
			active={active}
			onClick={onClick}
			id={id}
		/>
	);
});

StudentCard.displayName = 'StudentCard';