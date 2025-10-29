import "./SubjectsFooter.scss"


const SubjectsFooter = () => {
	return (
		<div className="SubjectsFooter">
			<div className="container">
				<div className="SubjectsFooter__content">
					<div className="SubjectsFooter__left">
						<h1 className="SubjectsFooter__left__title">
						Помощник
						</h1>
						<h2 className="SubjectsFooter__left__sub__title">
						Занятие
						</h2>
					</div>
					<div className="SubjectsFooter__right">
						<svg width="17" height="16" viewBox="0 0 17 16" fill="none" xmlns="http://www.w3.org/2000/svg">
							<rect width="6" height="6" rx="3" fill="#1C1C1C"/>
							<rect x="1" y="11" width="4" height="4" rx="2" stroke="#1C1C1C" stroke-width="2"/>
							<rect x="7.95703" y="1.97949" width="9" height="2" fill="#1C1C1C"/>
							<rect x="7.95703" y="11.9795" width="9" height="2" fill="#1C1C1C"/>
						</svg>
						<h1 className="SubjectsFooter__right__title">Выбрать</h1>
					</div>
				</div>
			</div>
		</div>
	)
}

export default SubjectsFooter