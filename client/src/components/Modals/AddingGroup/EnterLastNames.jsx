import { useState, useEffect } from "react";
import { Button } from "../../ui/button/button.jsx";
import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";
import DropdownMenu from "../../ui/DropdownMenu/DropdownMenu.jsx";
import { PanelView } from "../../ui/PanelView/PanelView.jsx";
import { PlusIcon } from "../../ui/icons/icons.jsx";

const generateUid = () => Math.random().toString(36).substring(2, 10);

const EnterLastNames = ({
	navigateTo,
	groupSize = 1,
	subgroups = [],
	lastNames = [],
	onLastNamesChange,
	onGroupSize
}) => {
	const [names, setNames] = useState(() =>
		Array.from({ length: groupSize }, (_, i) => {
			const existing = lastNames[i];
			return existing
				? { ...existing }
				: { name: "", subgroup: 0, uid: generateUid(), index: i };
		})
	);

	// Синхронизация с внешними lastNames и groupSize
	useEffect(() => {
		const needed = groupSize - names.length;
		if (needed > 0) {
			const newNames = [...names];
			for (let i = 0; i < needed; i++) {
				newNames.push({ name: "", subgroup: 0, uid: generateUid(), index: names.length + i });
			}
			setNames(newNames);
			onLastNamesChange?.(newNames);
		}
	}, [groupSize, lastNames]);

	const handleNameChange = (index, value) => {
		const updated = [...names];
		updated[index] = { ...updated[index], name: value };
		setNames(updated);
		onLastNamesChange?.(updated);
	};

	const handleSubgroupChange = (index, subgroup) => {
		const updated = [...names];
		updated[index] = { ...updated[index], subgroup };
		setNames(updated);
		onLastNamesChange?.(updated);
	};

	const handleAddStudent = () => {
		const newStudent = {
			name: "",
			subgroup: 0,
			uid: generateUid(),
			index: names.length
		};
		const updated = [...names, newStudent];
		setNames(updated);
		onLastNamesChange?.(updated);
		onGroupSize?.(updated.length); // обновляем groupSize у родителя
	};

	const allFilled = names.every(item => item.name.trim() !== "");

	const handleContinue = () => {
		if (allFilled) navigateTo("whoOwner");
	};

	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="10px">
				<Text variant="h1">Укажите фамилии</Text>
				<Text variant="header" dimmed>
					Эти данные не будут храниться у нас. Передавайте их только администраторам группы.
				</Text>
			</Layout>

			<Layout orientation="vertical" gap="20px">
				{names.map((item, index) => (
					<PanelView key={item.uid} orientation="horizontal" gap="10px">
						<Text dimmed variant="header">{index + 1}</Text>

						<Input
							variant="header"
							placeholder={`Фамилия Имя`}
							value={item.name}
							onChange={(e) => handleNameChange(index, e.target.value)}
						/>

						<DropdownMenu
							items={subgroups.map((sg, i) => ({
								label: sg || `${i + 1} п/г`,
								value: i
							}))}
							textVariant="header"
							value={item.subgroup}
							onValueChange={(value) => handleSubgroupChange(index, value)}
						>
							{subgroups[item.subgroup] || "Выберите подгруппу"}
						</DropdownMenu>
					</PanelView>
				))}

				<Button
					variant="transparent"
					gap="5px"
					icon={<PlusIcon size="small" />}
					onClick={handleAddStudent}
				>
					Добавить студента
				</Button>
			</Layout>

			<Button onClick={handleContinue} variant="primary" disabled={!allFilled}>
				Продолжить
			</Button>
		</Layout>
	);
};

export default EnterLastNames;
