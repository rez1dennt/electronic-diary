import { ContentView } from "../components/ui/ContentView/ContentView"
import { Layout } from "../components/ui/layout/layout"
import { Text } from "../components/ui/text/text"
import { PanelView } from "../components/ui/PanelView/PanelView"
import { Toggle } from "../components/ui/Toggle/Toggle"
import DropdownMenu from "../components/ui/DropdownMenu/DropdownMenu"
import { CardStandart } from "../components/ui/card/card"
import { useTheme } from "../components/ui/themeContext/themeContext"
import { CardView } from "../components/ui/cardView/cardView"

const Settings = () => {

	const { theme, setTheme } = useTheme();

	const themes = [
		{ label: "Системная", value: "system", },
		{ label: "Темная", value: "dark", },
		{ label: "Светлая", value: "light", }
	]

	const languages = [
		{ label: "Русский",},
		{ label: "Английский", }
	]
	
	const handleThemeChange = (value) => {
       
        setTheme(value); // ← устанавливаем тему
    }

	return (
		<ContentView>
			<Layout orientation="vertical" className="page__gap_block">
				<Layout orientation="vertical" className="page__gap_standart">
					<Layout orientation="vertical">
						<Text variant="display" dimmed={true}>Уведомления</Text>
						<Text  variant="title" dimmed={true}>Выберите какие уведомления вам стоит присылать в ботах</Text>
					</Layout>
					
					<PanelView>
						<Layout space_between={true}>
							<Text variant="title">Изменения</Text>
							<Toggle></Toggle>
						</Layout>

						<Layout space_between={true}>
							<Text variant="title">Новая оценка</Text>
							<Toggle></Toggle>
						</Layout>

						<Layout space_between={true}>
							<Text variant="title">Советы</Text>
							<Toggle></Toggle>
						</Layout>

						<Layout space_between={true}>
							<Text variant="title">Дедлайны</Text>
							<Toggle></Toggle>
						</Layout>
					</PanelView>
				</Layout>

				<Layout orientation="vertical" className="page__gap_standart">
					<Layout orientation="vertical">
						<Text variant="display" dimmed={true}>Внешний вид</Text>
						<Text variant="title" dimmed={true}>Кастомизируйте внешний вид приложения</Text>
					</Layout>
					
					<PanelView>

						<Layout space_between={true}>
							<Text variant="title">Тема</Text>

							<DropdownMenu items={themes} initialValue={theme} onValueChange={handleThemeChange}>
							</DropdownMenu>
						</Layout>

						<Layout space_between={true}>
							<Text variant="title">Язык</Text>

							<DropdownMenu items={languages}>
								<Text variant="title" dimmed={true}>Русский</Text>
							</DropdownMenu>
						</Layout>

						<Layout space_between={true}>
							<Text  variant="title">Оценки словами</Text>
							<Toggle ></Toggle>
						</Layout>

						<Layout space_between={true}>
							<Text  variant="title">Анимации</Text>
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

				<Layout orientation="vertical" className="page__gap_standart">
					<Layout orientation="vertical">
						<Text variant="display" dimmed={true}>Эксперементальное</Text>
						<Text variant="title" dimmed={true}>Нам важно тестировать новые функции</Text>
					</Layout>
					
					<PanelView>
						<Layout space_between={true}>
							<Text variant="title">ИИ-помощник</Text>
							<Toggle></Toggle>
						</Layout>
					</PanelView>
				</Layout>

				<Layout orientation="vertical" className="page__gap_standart">
					<Layout orientation="vertical">
						<Text variant="display" dimmed={true}>Поддержка</Text>
						<Text variant="title" dimmed={true}>Мы готовы вам помочь в любое время</Text>
					</Layout>
					
					<CardView orientation="vertical">
						<CardStandart title="Обучение" toggle={true}></CardStandart>
						<CardStandart title="Нам на кофе" toggle={true}></CardStandart>
					</CardView>
				</Layout>

			</Layout>
		</ContentView>
	)
}

export default Settings