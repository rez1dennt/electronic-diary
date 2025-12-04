import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import { PanelView } from '../ui/PanelView/PanelView.jsx';
import { Toggle } from '../ui/Toggle/Toggle.jsx';
import DropdownMenu from '../ui/DropdownMenu/DropdownMenu.jsx';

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
		<Layout orientation="vertical" className="page__gap_standart">
			<Layout orientation="vertical">
				<Text variant="display" dimmed={true}>Внешний вид</Text>
				<Text variant="title" dimmed={true}>Кастомизируйте внешний вид приложения</Text>
			</Layout>
			
			<PanelView>
				<Layout space_between={true}>
					<Text variant="title">Тема</Text>
					<DropdownMenu items={themes} initialValue={theme} onValueChange={onThemeChange}>
					</DropdownMenu>
				</Layout>

				<Layout space_between={true}>
					<Text variant="title">Язык</Text>
					<DropdownMenu items={languages}>
						<Text variant="title" dimmed={true}>Русский</Text>
					</DropdownMenu>
				</Layout>

				<Layout space_between={true}>
					<Text variant="title">Оценки словами</Text>
					<Toggle ></Toggle>
				</Layout>

				<Layout space_between={true}>
					<Text variant="title">Анимации</Text>
					<Toggle ></Toggle>
				</Layout>
			</PanelView>

			<PanelView>
				<Layout space_between={true}>
					<Text variant="title">Размер шрифта</Text>
					<DropdownMenu>
						<Text variant="title" dimmed={true}>По умолчанию</Text>
					</DropdownMenu>
				</Layout>

				<Layout space_between={true}>
					<Text variant="title">Повышенный контраст</Text>
					<Toggle></Toggle>
				</Layout>
			</PanelView>
		</Layout>
	);
};

export default AppearanceSection;
