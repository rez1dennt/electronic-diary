import { CardGrade } from "../../ui/card/card";

import { CardView } from "../../ui/cardView/cardView";
import "./grades.scss"

const grades = () => {
	return (
		<div className="grades">
			<div className="container">
				<div className="grades__content">
					<div className="grades__text">
						<h1 className="grades__title"> Оценки за</h1>
						<h2 className="grades__sub__title">Сегодня</h2>
					</div>
					<CardView className="grades__box" orientation="horizontal">

						<CardGrade grade="4" subject="Математика" tip="Лекция"></CardGrade>
						<CardGrade grade="" subject="Математика" tip="Лекция"></CardGrade>
						<CardGrade grade="б" subject="История" tip="Лекция"></CardGrade>
						
					</CardView>
				</div>
			</div>
		</div>
	)
}

export default grades;