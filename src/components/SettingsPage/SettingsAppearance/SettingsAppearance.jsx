import Switch from "../../Switch/Switch.jsx";
import {ContentView} from "../../ui/ContentView/ContentView.jsx";
import {ChevronDownIcon} from "../../ui/icons/icons.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {PanelView} from "../../ui/PanelView/PanelView.jsx";
import {HookSwitch} from "../../customHookSwitch/HookSwitch.jsx"
import {Text} from "../../ui/text/text.jsx"

export const SettingsAppearance = () => {

	const wordGradesSwitch = HookSwitch(false);

	const highContrastSwitch = HookSwitch(false);
	
	return (
		<ContentView orientation="vertical"  marginBottom = "140px">
			<Layout orientation="vertical" marginBottom = "30px">
				<Text gap="10px" color="gray" variant= "display">Внешний вид</Text>
				<Text color="gray" variant= "header">Кастомизируйте внешний вид журнала</Text>
			</Layout>
			
			<PanelView marginBottom = "30px" >
				{/* Тема */}
				<Layout style={{ alignItems: 'center' }} space_between={true} marginBottom="20px">
					<Text variant="display">Тема</Text>
					<Layout style={{ alignItems: 'center' }} gap="10px">
						<Text variant="display">Системная</Text>
						<ChevronDownIcon size="small" />
					</Layout>
				</Layout>
				
				{/* Язык */}
				<Layout style={{ alignItems: 'center' }} space_between={true} marginBottom="20px">
					<Text variant="display">Язык</Text>
					<Layout style={{ alignItems: 'center' }} gap="10px">
						<Text variant="display">Русский</Text>
						<ChevronDownIcon size="small" />
					</Layout>
				</Layout>
				
				{/* Оценки словами */}
				<Layout style={{ alignItems: 'center' }} space_between={true} marginBottom="20px">
					<Text variant="display">Оценки словами</Text>
					<Switch
						checked={wordGradesSwitch.checked}
						onChange={wordGradesSwitch.onChange}
						size="medium"
					/>
				</Layout>
				
			
				
			</PanelView>
			<PanelView  >
				<Layout style={{ alignItems: 'center' }} space_between={true} marginBottom="20px">
					<Text variant="display">Размер шрифта</Text>
					<Layout style={{ alignItems: 'center' }} gap="10px">
						<Text variant="display">По умолчанию</Text>
						<ChevronDownIcon size="small" />
					</Layout>
				</Layout>
				
				{/* Повышенный контраст */}
				<Layout style={{ alignItems: 'center' }} space_between={true} marginBottom="20px">
					<Text variant="display">Повышенный контраст</Text>
					<Switch
						checked={highContrastSwitch.checked}
						onChange={highContrastSwitch.onChange}
						size="medium"
					/>
				</Layout>
			</PanelView>
		</ContentView>
	)
}