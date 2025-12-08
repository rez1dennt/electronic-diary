import { CardBase } from "../../ui/card/card.jsx";
import { Button } from "../../ui/button/button.jsx";
import { CrossIcon, CheckIcon } from "../../ui/icons/icons.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import "./AddStudentCard.scss";
import { Input } from "../../ui/Input/Input.jsx";
import DropdownMenu from "../../ui/DropdownMenu/DropdownMenu.jsx";

export const AddStudentCard = ({
	                               fullName = "",
	                               group = "1 п/г",
	                               onFullNameChange,
	                               onGroupChange,
	                               onSave,
	                               onCancel
                               }) => {
	
	const groups = [
		{ label: "1 п/г", value: "1 п/г" },
		{ label: "2 п/г", value: "2 п/г" }
	];
	
	return (
		<div className="add-student-card">
			<CardBase
				title={
					<Input
						variant="display"
						placeholder="Фамилия Имя"
						value={fullName}
						onChange={e => onFullNameChange(e.target.value)}
					/>
				}
				children={
					<DropdownMenu
						items={groups}
						value={group}
						onValueChange={onGroupChange}
					/>
				}
				variant="fill"
				colorScheme="black"
			/>
			
			<Layout gap="10px" className="add-student-card__actions">
				<Button
					variant="primary"
					onClick={onSave}
					disabled={!fullName.trim()}
					icon={<CheckIcon size="small" />}
				>
					Добавить
				</Button>
				<Button
					variant="transparent"
					onClick={onCancel}
					icon={<CrossIcon size="small" />}
				>
					Отмена
				</Button>
			</Layout>
		</div>
	);
};
