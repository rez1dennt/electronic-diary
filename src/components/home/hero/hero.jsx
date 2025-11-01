import "./hero.scss"
import Header from "/src/components/home/header/header.jsx"
import { Button } from "../../ui/button/button"

const hero = () => {
return(
		
		<div className="hero">
			<div className="container">
				<div className="hero__content">
				<h1 className="hero__title">
					Забота о вас
				</h1>
					<p className="hero__sub__title">
						Нам кажется, <br/> Вы приболели
					</p>
					<div className="hero__buttons">
						<Button variant="glass" theme="dark">Открыть больничный</Button>
						<Button variant="glass" theme="dark">Просто отсуствую</Button>
					</div>
		
				</div>
			</div>
		</div>

)
}


export default hero