import Switch from "../../Switch/Switch.jsx";
import {ContentView} from "../../ui/ContentView/ContentView.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {PanelView} from "../../ui/PanelView/PanelView.jsx";
import {HookSwitch} from "../../customHookSwitch/HookSwitch.jsx"
import {Text} from "../../ui/text/text.jsx"


export const SettingsExperimental = () => {

	const aiAssistantSwitch = HookSwitch(false);

	
	return (
		<ContentView orientation="vertical" marginBottom = "140px" >
			<Layout orientation="vertical" marginBottom = "30px">
				<Text gap="10px" color="gray" variant= "display">Экспериментально</Text>
				<Text color="gray" variant= "header">Нам важно тестировать новые функции</Text>
			</Layout>
			
			<PanelView >
				{/* ИИ-помощник */}
				<Layout style={{ alignItems: 'center' }} space_between={true} marginBottom="20px">
					<Text variant="display">ИИ-помощник</Text>
					<Switch
						checked={aiAssistantSwitch.checked}
						onChange={aiAssistantSwitch.onChange}
						size="medium"
					/>
				</Layout>
			</PanelView>
		</ContentView>
	)
}