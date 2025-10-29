import "./HomeWork.scss"
import HomeWorkCard from "/src/components/home/HomeWorkCard/HomeWorkCard.jsx"

const HomeWork = () => {
	return (
		<div className="HomeWork">
			<div className="container">
				<div className="HomeWork__content">
					<div className="HomeWork__text">
						<h1 className="HomeWork__title">
							Задания
						</h1>
						<button className="HomeWork__button">
							Сегодня
						</button>
					</div>
					<div className="HomeWork__box-card">
					<HomeWorkCard/>
					</div>
				</div>
			</div>
		</div>
	)
}

export default HomeWork