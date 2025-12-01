import { useState } from "react";
import { Button } from "../../ui/button/button.jsx";
import { PlusIcon } from "../../ui/icons/icons.jsx";
import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";

const CreateSubgroups = ({
	                         navigateTo,
	                        
	                         subgroups = [],
	                         onSubgroupsChange,
	                         
                         }) => {
	const [newSubgroupName, setNewSubgroupName] = useState("");
	
	// Добавить новую подгруппу
	const handleAddSubgroup = () => {
		if (!newSubgroupName.trim()) return;
		
		const updatedSubgroups = [...subgroups, newSubgroupName.trim()];
		if (onSubgroupsChange) {
			onSubgroupsChange(updatedSubgroups);
		}
		setNewSubgroupName("");
	};
	
	const handleKeyPress = (e) => {
		if (e.key === 'Enter' && newSubgroupName.trim()) {
			handleAddSubgroup();
		}
	};
	
	const handleContinue = () => {
		navigateTo('EnterLastNames');
	};
	
	return (
		<Layout orientation="vertical" gap="30px">
			{/* Заголовок и описание */}
			<Layout orientation="vertical" gap="10px">
				<Text variant="display">
					Создайте подгруппы
				</Text>
				<Text
					variant="header"
					dimmed={true}
				>
					Вы можете создать подгруппы для своих студентов
				</Text>
			</Layout>
			
		
			<Layout orientation="vertical" gap="15px">
			
					<Input
						variant="display"
						placeholder="Название подгруппы"
						value={newSubgroupName}
						onChange={(e) => setNewSubgroupName(e.target.value)}
						onKeyPress={handleKeyPress}
						style={{ justifyContent: "center" }}
					/>
				
				
				
			
				{subgroups.length > 0 && (
					<Layout orientation="vertical" gap="10px">
						<Text variant="caption" dimmed={true}>
							Добавленные подгруппы:
						</Text>
						{subgroups.map((subgroup, index) => (
							<Text key={index} variant="header">
								• {subgroup}
							</Text>
						))}
					</Layout>
				)}
			</Layout>
			
		
				<Button
					onClick={handleContinue}
					variant="primary"
			
					>
					 Продолжить
				</Button>
		
			
		</Layout>
	);
};

export default CreateSubgroups;