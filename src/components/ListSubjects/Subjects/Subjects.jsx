import "./Subjects.scss"
import {HamburgerIcon} from "../../ui/icons/icons.jsx";
import {Layout} from "../../ui/layout/layout.jsx";




const Subjects = () => {
	return(
		<div className="subjects">
			<div className="container">
				<div className="subjects__content">
					<Layout orientation="vertical">
						<h1 className="subjects__title">
							Дата
						</h1>
						<h2 className="subjects__sub__title">Информационные технологии</h2>
					</Layout>
					<div className="subjects__right">
						<HamburgerIcon color="inherit" />
						<h1 className="subjects__right__title">
							Вид
						</h1>
					</div>
				</div>
			</div>
		</div>
	)
}

export default Subjects