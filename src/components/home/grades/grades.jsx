import { CardGrade } from "../../ui/card/card";

import { CardView } from "../../ui/cardView/cardView";
import "./grades.scss"
import { ContentView } from "../../ui/ContentView/ContentView";
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";

const grades = () => {
	return (
	

		<ContentView orientation="vertical" gap="var(--gap-header-and-content)">
			<Layout gap="10px" className="text__nowrap">
				<Text variant="display" noContentView="true" dimmed="true" сд >Оценки за</Text>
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