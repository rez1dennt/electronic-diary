import { Button } from "../../ui/button/button.jsx";
import { PlusIcon } from "../../ui/icons/icons.jsx";
import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";
import { PanelView } from "../../ui/PanelView/PanelView.jsx";

const CreateSubgroups = ({ navigateTo, subgroups = [], onSubgroupsChange }) => {
	// Обновление конкретной подгруппы
	const handleChange = (index, value) => {
		const updated = [...subgroups];
		updated[index] = value;
		onSubgroupsChange(updated);
	};

	// Добавить новую подгруппу
	const handleAddSubgroup = () => {
		onSubgroupsChange([...subgroups, ""]);
	};

	const handleContinue = () => {
		const cleaned = subgroups.filter(name => name.trim());
		onSubgroupsChange(cleaned);
		navigateTo("EnterLastNames");
	};

	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="5px">
				<Text variant="display">Создайте подгруппы</Text>
				<Text variant="header" dimmed>
					Вы можете создать подгруппы для своих студентов
				</Text>
			</Layout>

			<Layout orientation="vertical" gap="10px">
				{subgroups.map((name, index) => (
					<PanelView key={index}>
						<Input
							variant="header"
							placeholder={`Подгруппа ${index + 1}`}
							value={name}
							onChange={(e) => handleChange(index, e.target.value)}
							autoFocus={index === subgroups.length - 1}
						/>
					</PanelView>
				))}

				<Button
					variant="transparent"
					gap="5px"
					icon={<PlusIcon size="small" />}
					onClick={handleAddSubgroup}
				>
					Добавить подгруппу
				</Button>
			</Layout>

			<Button onClick={handleContinue} variant="primary">
				Продолжить
			</Button>
		</Layout>
	);
};

export default CreateSubgroups;
