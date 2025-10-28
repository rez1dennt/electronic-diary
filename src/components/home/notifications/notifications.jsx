import "./notifications.scss"

const notifications = () => {
	return (
		<div className="notifications">
			<div className="container">
				<div className="notifications__content">
					<div className="notifications__text">
						<h1 className="notifications__title">Уведомления</h1>
						<h2 className="notifications__sub__title">Сегодня</h2>
					</div>
					
					<div className="notifications__card">
						<h1 className="notifications__card__title">Кто за цветы?</h1>
						<h2 className="notifications__card__sub__title">21 из 30</h2>
					</div>
				</div>
			</div>
		</div>
	)
}

export default notifications