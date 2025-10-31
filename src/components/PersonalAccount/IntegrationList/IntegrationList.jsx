import "./IntegrationList.scss"

const IntegrationsList = () => {
	const integrationsData = [
		{
			title: "Сообщения",
			service: "Telegram, Max",
			buttonText: "Отвязать"
		},
		{
			title: "Домашнее задание",
			service: "Telegram, Max",
			buttonText: "Отвязать"
		},
		{
			title: "Расписание УлГТУ",
			service: "Сервис",
			buttonText: "Отвязать"
		}
	];
	
	return (
		<div className="IntegrationsList">
			<div className="container">
				<h2 className="IntegrationsList__title">Интеграции</h2>
				<div className="IntegrationsList__content">
					{integrationsData.map((item, index) => (
						<div
							key={index}
							className="IntegrationCard"
						>
							<h3 className="IntegrationCard__title">{item.title}</h3>
							<div className="IntegrationCard__block">
								<p className="IntegrationCard__service">{item.service}</p>
								<button className="IntegrationCard__button">
									{item.buttonText}
								</button>
							</div>
						
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

export default IntegrationsList;