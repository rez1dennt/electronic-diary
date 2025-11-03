import { CardGrade } from "../../ui/card/card";

import { CardView } from "../../ui/cardView/cardView";
import "./grades.scss"
import { ContentView } from "../../ui/ContentView/ContentView";
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";

const grades = () => {
	return (
		// <div className="grades">
		// 	<div className="container">
		// 		<div className="grades__content">
		// 			<div className="grades__text">
		// 				<h1 className="grades__title"> Оценки за</h1>
		// 				<h2 className="grades__sub__title">Сегодня</h2>
		// 			</div>
		// 			<CardView className="grades__box" orientation="horizontal">

		// 				<CardGrade grade="4" subject="Математика" tip="Лекция"></CardGrade>
		// 				<CardGrade grade="" subject="Математика" tip="Лекция"></CardGrade>
		// 				<CardGrade grade="б" subject="История" tip="Лекция"></CardGrade>

		// 			</CardView>
		// 		</div>
		// 	</div>
		// </div>

		<ContentView orientation="vertical" gap="20px">
			<Layout gap="10px">
				<Text variant="display" noContentView="">Оценки за</Text>
				<Input variant="display" noContentView="">Сегодня</Input>
			</Layout>

			<CardView scroll={true}>

				<CardGrade grade="4" subject="Математика" tip="Лекция"></CardGrade>
				<CardGrade grade="" subject="Математика" tip="Лекция"></CardGrade>
				<CardGrade grade="б" subject="История" tip="Лекция"></CardGrade>
				<CardGrade grade="б" subject="История" tip="Лекция"></CardGrade>
				<CardGrade grade="б" subject="История" tip="Лекция"></CardGrade>
				<CardGrade grade="б" subject="История" tip="Лекция"></CardGrade>
				<CardGrade grade="б" subject="История" tip="Лекция"></CardGrade>
				<CardGrade grade="б" subject="История" tip="Лекция"></CardGrade>
				<CardGrade grade="б" subject="История" tip="Лекция"></CardGrade>
				<CardGrade grade="5" subject="История" tip="Лекция"></CardGrade>

			</CardView>
		</ContentView>

	)
}

export default grades;