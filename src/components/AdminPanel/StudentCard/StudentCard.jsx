import { memo } from "react";
import { CardWithDropdown } from "../CardWithDropdown/CardWithDropdown.jsx";
import { CrownIcon, CheckIcon, SettingsIcon, UserIcon, TrashIcon } from "../../ui/icons/icons.jsx";

export const StudentCard = memo(({
	                                 student,
	                                 onToggleAdmin,
	                                 onDelete,
	                                 dimmed = false // ← новый пропс для затемнения
                                 }) => {
	const { id, name, group, isAdmin } = student;
	
	const getStudentIcon = () => {
		if (isAdmin) {
			return <CrownIcon color="yellow" size="small" />;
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
			title={name}
			children={group}
			dropdownItems={dropdownItems}
			icon={getStudentIcon()}
			studentData={student}
			dimmed={dimmed} // ← передаем пропс затемнения
			disabled={dimmed} // ← отключаем клики в режиме добавления
		/>
	);
});

StudentCard.displayName = 'StudentCard';