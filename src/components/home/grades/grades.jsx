import "./grades.scss"
import { CardGrade } from "../../ui/card/card";
import { CardView } from "../../ui/cardView/cardView";
import { ContentView } from "../../ui/ContentView/ContentView";
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";

const grades = () => {
	return (
	

		<ContentView orientation="vertical" gap="20px">
			<Layout gap="10px">
				<Text variant="display" noContentView="true" dimmed={true} className="text__nowrap">Оценки за</Text>
				<Input variant="display" noContentView="true">Сегодня</Input>
			</Layout>

			<CardView scroll={true} orientation="horizontal">

				<CardGrade grade="4" subject="Математика" tip="Лекция"></CardGrade>
				<CardGrade grade="" subject="Математика" tip="Лекция"></CardGrade>
			</CardView>
		</ContentView>

	)
}

export default grades;