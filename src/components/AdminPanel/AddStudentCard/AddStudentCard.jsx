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
	                               onSave,
	                               onCancel
                               }) => {

	const groups = [
		{ label: "1 п/г", onClick: () => console.log("Edit"), value: "first"},
		{ label: "2 п/г", onClick: () => console.log("Edit"), value: "second"}
	]
	
	return (
		<div className="add-student-card">
			<CardBase 
				title={
					<Input placeholder="Фамилия Имя" variant="display"></Input>
				}
				children={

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