import "./hero.scss"
import Header from "/src/components/home/header/header.jsx"

const hero = () => {
return(
		
		<div className="hero">
			<div className="container">
				<Header/>
				<div className="hero__content">
				<h1 className="hero__title">
					Забота о вас
				</h1>
					<p className="hero__sub__title">
						Нам кажется, <br/> Вы приболели
					</p>
					<div className="hero__buttons">
						<button className="hero__button-white">
							Да, открыть больничный
						</button>
						<button className="hero__button-gray">
							Нет, просто отсуствую
						</button>
					</div>
		
				</div>
			</div>
		</div>

)
}


export default hero