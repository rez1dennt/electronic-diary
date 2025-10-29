import "./grades.scss"
import CardGrade from "/src/components/home/cardGrade/cardGrade.jsx";

const grades = () => {
	return (
		<div className="grades">
			<div className="container">
				<div className="grades__content">
					<div className="grades__text">
						<h1 className="grades__title"> Оценки за</h1>
						<h2 className="grades__sub__title">Сегодня</h2>
					</div>
					<div className="grades__box">
						<CardGrade/>
						<CardGrade/>
						
					
					</div>
				
					
				</div>
			</div>
		</div>
	)
}

export default grades;