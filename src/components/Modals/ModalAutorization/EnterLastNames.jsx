import { useState, useCallback } from "react";
import { Button } from "../../ui/button/button.jsx";
import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";
import { PlusIcon } from "../../ui/icons/icons.jsx";
import DropdownMenu from "../../ui/DropdownMenu/DropdownMenu.jsx";

const EnterLastNames = ({
	                        navigateTo,
	                        subgroups = [],
	                        onLastNamesChange
                        }) => {
	const [names, setNames] = useState([{ name: "", subgroup: 0 }]);
	
	const addNameField = useCallback(() => {
		setNames([...names, { name: "", subgroup: 0 }]);
	}, [names]);
	
	const updateName = useCallback((index, value) => {
		const newNames = [...names];
		newNames[index].name = value;
		setNames(newNames);
		
		// Сохраняем ВСЕ данные, включая subgroup
		if (onLastNamesChange) {
			// Фильтруем только заполненные имена, но сохраняем subgroup
			const filtered = newNames.filter(item => item.name.trim() !== "");
			onLastNamesChange(filtered);
		}
	}, [names, onLastNamesChange]);
	
	const updateSubgroup = useCallback((index, subgroupIndex) => {
		const newNames = [...names];
		newNames[index].subgroup = subgroupIndex;
		setNames(newNames);
		
		// Сохраняем ВСЕ данные при изменении subgroup
		if (onLastNamesChange) {
			const filtered = newNames.filter(item => item.name.trim() !== "");
			onLastNamesChange(filtered);
		}
	}, [names, onLastNamesChange]);
	

	
	const getGroupItems = useCallback(() => {
		if (subgroups.length > 0) {
			return subgroups.map((subgroup, index) => ({
				label: `${index + 1} п/г`,
				value: index,
				onClick: () => {}
			}));
		}
		
		return [
			{ label: "1 п/г", value: 0, onClick: () => {} },
			{ label: "2 п/г", value: 1, onClick: () => {} }
		];
	}, [subgroups]);
	
	const handleContinue = useCallback(() => {
		
		
		// Сохраняем данные перед переходом
		const filtered = names.filter(item => item.name.trim() !== "");
		if (onLastNamesChange) {
			onLastNamesChange(filtered);
		}
		
		navigateTo('saveFile');
	}, [names, navigateTo, onLastNamesChange]);
	
	const groupItems = getGroupItems();
	
	
	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="10px">
				<Text variant="h1">Укажите фамилии</Text>
				<Text variant="header" dimmed={true}>
					Эти данные не будут хранится у нас <br/> Передавайте их только администраторам группы
				</Text>
			</Layout>
			
			<Layout orientation="vertical" gap="20px">
				{names.map((item, index) => (
					<Layout
						key={index}
						orientation="horizontal"
						gap="10px"
						style={{ alignItems: "center" }}
					>
						<Text variant="header" style={{ minWidth: "30px" }}>
							{index + 1}.
						</Text>
						
						<Input
							variant="display"
							placeholder="Фамилия Имя"
							value={item.name}
							onChange={(e) => updateName(index, e.target.value)}
							style={{ flex: 1 }}
						/>
						
						<div style={{ minWidth: "100px" }}>
							<DropdownMenu
								items={groupItems}
								initialValue={item.subgroup}
								onChange={(value) => updateSubgroup(index, value)}
								variant="border"
								size="small"
							/>
						</div>
						
						
					</Layout>
				))}
				
				<Button
					onClick={addNameField}
					variant="glass"
					
					icon={<PlusIcon />}
				>
					Добавить студента
				</Button>
			</Layout>
			
			<Layout orientation="horizontal">
				<Button
					onClick={handleContinue}
					variant="primary"
					style={{ flex: 1 }}
				>
					Продолжить
				</Button>
			</Layout>
		</Layout>
	);
};

export default EnterLastNames;