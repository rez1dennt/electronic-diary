import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import { PanelView } from '../ui/PanelView/PanelView.jsx';
import { Toggle } from '../ui/Toggle/Toggle.jsx';
import DropdownMenu from '../ui/DropdownMenu/DropdownMenu.jsx';
import { SectionDefaultPrefab } from '../ui/Prefabs/prefab.section.jsx';

const AppearanceSection = ({ theme, onThemeChange }) => {
	const themes = [
		{ label: "Системная", value: "system" },
		{ label: "Темная", value: "dark" },
		{ label: "Светлая", value: "light" }
	];

	const languages = [
		{ label: "Русский" },
		{ label: "Английский" }
	];

	return (
		<Layout as="section" orientation="vertical" className="section__default">
			<SectionDefaultPrefab header="Внешний вид" description="Кастомизируйте внешний вид приложения"></SectionDefaultPrefab>
			
			<PanelView>
				<Layout space_between={true}>
					<Text variant="subtitle2">Тема</Text>
					<DropdownMenu items={themes} initialValue={theme} onValueChange={onThemeChange}>
					</DropdownMenu>
				</Layout>

				<Layout space_between={true}>
					<Text variant="subtitle2">Язык</Text>
					<DropdownMenu items={languages}>
						<Text variant="subtitle2" dimmed={true}>Русский</Text>
					</DropdownMenu>
				</Layout>

				<Layout space_between={true}>
					<Text variant="subtitle2">Оценки словами</Text>
					<Toggle ></Toggle>
				</Layout>

				<Layout space_between={true}>
					<Text variant="subtitle2">Анимации</Text>
					<Toggle ></Toggle>
				</Layout>
			</PanelView>

			<PanelView>
				<Layout space_between={true}>
					<Text variant="subtitle2">Размер шрифта</Text>
					<DropdownMenu>
						<Text variant="subtitle2" dimmed={true}>По умолчанию</Text>
					</DropdownMenu>
				</Layout>

				<Layout space_between={true}>
					<Text variant="subtitle2">Повышенный контраст</Text>
					<Toggle></Toggle>
				</Layout>
			</PanelView>
		</Layout>
	);
};

export default AppearanceSection;
