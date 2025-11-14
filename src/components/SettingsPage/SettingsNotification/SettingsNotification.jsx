import Switch from "../../Switch/Switch.jsx";
import {ContentView} from "../../ui/ContentView/ContentView.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {PanelView} from "../../ui/PanelView/PanelView.jsx";
import {HookSwitch} from "../../customHookSwitch/HookSwitch.jsx"
import {Text} from "../../ui/text/text.jsx"

export const SettingsNotification = () => {
	// Создаем отдельные состояния для каждого переключателя
	const changesSwitch = HookSwitch(false);
	const newGradeSwitch = HookSwitch(false);
	const tipsSwitch = HookSwitch(true);
	const deadlinesSwitch = HookSwitch(true);
	
	return (
		<ContentView orientation="vertical" marginBottom = "140px" >
			<Layout orientation="vertical" marginBottom = "30px">
				<Text gap="10px" color="gray" variant= "display">Уведомления</Text>
				<Text color="gray" variant= "header">Выберите какие уведомления вам стоит присылать в ботах</Text>
			</Layout>
			
			<PanelView >
				{/* Изменения */}
				<Layout style={{ alignItems: 'center' }} space_between={true} marginBottom="20px">
					<Text variant="display">Изменения</Text>
					<Switch
						checked={changesSwitch.checked}
						onChange={changesSwitch.onChange}
						size="medium"
					/>
				</Layout>
				
				{/* Новая оценка */}
				<Layout style={{ alignItems: 'center' }} space_between={true} marginBottom="20px">
					<Text variant="display">Новая оценка</Text>
					<Switch
						checked={newGradeSwitch.checked}
						onChange={newGradeSwitch.onChange}
						size="medium"
					/>
				</Layout>
				
				{/* Советы */}
				<Layout style={{ alignItems: 'center' }} space_between={true} marginBottom="20px">
					<Text variant="display">Советы</Text>
					<Switch
						checked={tipsSwitch.checked}
						onChange={tipsSwitch.onChange}
						size="medium"
					/>
				</Layout>
				
				{/* Дедлайны */}
				<Layout style={{ alignItems: 'center' }} space_between={true}>
					<Text variant="display">Дедлайны</Text>
					<Switch
						checked={deadlinesSwitch.checked}
						onChange={deadlinesSwitch.onChange}
						size="medium"
					/>
				</Layout>
			</PanelView>
		</ContentView>
	)
}