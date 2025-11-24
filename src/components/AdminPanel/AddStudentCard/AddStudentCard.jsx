import { useState } from "react";
import { CardBase } from "../../ui/card/card.jsx";
import { Button } from "../../ui/button/button.jsx";
import { CrossIcon, CheckIcon, ChevronDownIcon } from "../../ui/icons/icons.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import "./AddStudentCard.scss";
import { Input } from "../../ui/Input/Input.jsx";
import DropdownMenu from "../../ui/DropdownMenu/DropdownMenu.jsx"

export const AddStudentCard = ({
	                               lastName = "",
	                               firstName = "",
	                               group = "1 п/г",
	                               onLastNameChange,
	                               onFirstNameChange,
	                               onGroupChange,
	                               onSave,
	                               onCancel
                               }) => {
	const [isGroupOpen, setIsGroupOpen] = useState(false);

	const groups = [
		{ label: "1 п/г", onClick: () => console.log("Edit"), value: "first"},
		{ label: "2 п/г", onClick: () => console.log("Edit"), value: "second"}
	]
	
	return (
		<div className="add-student-card">
			<CardBase 
				title={
					// <div className="add-student-card__name-fields">
					// 	<input
					// 		type="text"
					// 		className="add-student-card__input add-student-card__input--lastname"
					// 		placeholder="Фамилия"
					// 		value={lastName}
					// 		onChange={(e) => onLastNameChange(e.target.value)}
					// 		autoFocus
					// 	/>
					// 	<input
					// 		type="text"
					// 		className="add-student-card__input add-student-card__input--firstname"
					// 		placeholder="Имя"
					// 		value={firstName}
					// 		onChange={(e) => onFirstNameChange(e.target.value)}
					// 	/>
					// </div>

					<Input placeholder="Фамилия Имя" variant="display"></Input>

				}
				children={
					// <div className="add-student-card__group-section">
					// 	<span className="add-student-card__group-label">Подгруппа</span>
					// 	<div
					// 		className="add-student-card__group-select"
					// 		onClick={() => setIsGroupOpen(!isGroupOpen)}
					// 	>
					// 		<span>{group}</span>
					// 		<ChevronDownIcon
					// 			size="small"
					// 			className={`add-student-card__chevron ${isGroupOpen ? 'add-student-card__chevron--open' : ''}`}
					// 		/>
							
					// 		{isGroupOpen && (
					// 			<div className="add-student-card__group-dropdown">
					// 				<div
					// 					className={`add-student-card__group-option ${group === "1 п/г" ? 'add-student-card__group-option--selected' : ''}`}
					// 					onClick={() => {
					// 						onGroupChange("1 п/г");
					// 						setIsGroupOpen(false);
					// 					}}
					// 				>
					// 					1 п/г
					// 				</div>
					// 				<div
					// 					className={`add-student-card__group-option ${group === "2 п/г" ? 'add-student-card__group-option--selected' : ''}`}
					// 					onClick={() => {
					// 						onGroupChange("2 п/г");
					// 						setIsGroupOpen(false);
					// 					}}
					// 				>
					// 					2 п/г
					// 				</div>
					// 			</div>
					// 		)}
					// 	</div>
					// </div>

					<DropdownMenu items={groups} initialValue="first">
					</DropdownMenu>
				}
				variant="fill"
				colorScheme="black"
			/>
			
			<Layout gap="10px" className="add-student-card__actions">
				<Button
					variant="primary"
					onClick={onSave}
					disabled={!lastName.trim() || !firstName.trim()}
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