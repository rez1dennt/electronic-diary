import { ContentView } from "../components/ui/ContentView/ContentView"
import { Layout } from "../components/ui/layout/layout"
import { Text } from "../components/ui/text/text"
import { PanelView } from "../components/ui/PanelView/PanelView"
import { Toggle } from "../components/ui/Toggle/Toggle"
import DropdownMenu from "../components/ui/DropdownMenu/DropdownMenu"
import { CardStandart } from "../components/ui/card/card"
import { useTheme } from "../components/ui/themeContext/themeContext"

const Settings = () => {

	const { theme, setTheme } = useTheme();

	const themes = [
		{ label: "Системная", value: "system", },
		{ label: "Темная", value: "dark", },
		{ label: "Светлая", value: "light", }
	]

	const languages = [
		{ label: "Русский", onClick: () => console.log("Edit")},
		{ label: "Английский", onClick: () => console.log("Edit")}
	]
	
	const handleThemeChange = (value, label) => {
        console.log("Выбрана тема:", value);
        setTheme(value); // ← устанавливаем тему
    }

	return (
		<ContentView>
			<Layout orientation="vertical" className="page__gap_block">
				<Layout orientation="vertical" className="page__gap_standart">
					<Layout orientation="vertical">
						<Text variant="display" dimmed={true}>Уведомления</Text>
						<Text  variant="header" dimmed={true}>Выберите какие уведомления вам стоит присылать в ботах</Text>
					</Layout>
					
					<PanelView>
						<Layout space_between={true}>
							<Text variant="header">Изменения</Text>
							<Toggle></Toggle>
						</Layout>

						<Layout space_between={true}>
							<Text variant="header">Новая оценка</Text>
							<Toggle></Toggle>
						</Layout>

						<Layout space_between={true}>
							<Text variant="header">Советы</Text>
							<Toggle></Toggle>
						</Layout>

						<Layout space_between={true}>
							<Text variant="header">Дедлайны</Text>
							<Toggle></Toggle>
						</Layout>
					</PanelView>
				</Layout>

				<Layout orientation="vertical" className="page__gap_standart">
					<Layout orientation="vertical">
						<Text variant="display" dimmed={true}>Внешний вид</Text>
						<Text variant="header" dimmed={true}>Кастомизируйте внешний вид приложения</Text>
					</Layout>
					
					<PanelView>

						<Layout space_between={true}>
							<Text variant="header">Тема</Text>

							<DropdownMenu items={themes} initialValue={theme} onValueChange={handleThemeChange}>
							</DropdownMenu>
						</Layout>

						<Layout space_between={true}>
							<Text variant="header">Язык</Text>

							<DropdownMenu items={languages}>
								<Text variant="header" dimmed={true}>Русский</Text>
							</DropdownMenu>
						</Layout>

						<Layout space_between={true}>
							<Text  variant="header">Оценки словами</Text>
							<Toggle ></Toggle>
						</Layout>
					</PanelView>

					<PanelView>

						<Layout space_between={true}>
							<Text variant="header">Размер шрифта</Text>

							<DropdownMenu>
								<Text variant="header" dimmed={true}>По умолчанию</Text>
							</DropdownMenu>
						</Layout>

						<Layout space_between={true}>
							<Text variant="header">Повышенный контраст</Text>
							<Toggle></Toggle>
						</Layout>
					</PanelView>
				</Layout>

				<Layout orientation="vertical" className="page__gap_standart">
					<Layout orientation="vertical">
						<Text variant="display" dimmed={true}>Эксперементальное</Text>
						<Text variant="header" dimmed={true}>Нам важно тестировать новые функции</Text>
					</Layout>
					
					<PanelView>
						<Layout space_between={true}>
							<Text variant="header">ИИ-помощник</Text>
							<Toggle></Toggle>
						</Layout>
					</PanelView>
				</Layout>

				<Layout orientation="vertical" className="page__gap_standart">
					<Layout orientation="vertical">
						<Text variant="display" dimmed={true}>Поддержка</Text>
						<Text variant="header" dimmed={true}>Мы готовы вам помочь в любое время</Text>
					</Layout>
					
					<CardStandart title="Обучение" orientation="vertical" toggle={true}></CardStandart>
				</Layout>

			</Layout>
		</ContentView>
	)
}

export default Settings