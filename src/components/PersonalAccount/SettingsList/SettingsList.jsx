import "./SettingsList.scss";

const SettingsList = () => {
	const settingsData = [
		{
			title: "Дисциплины",
			count: "35 дисциплин"
		},
		{
			title: "Интеграции",
			count: null // без счетчика
		},
		
	];
	
	return (
		<div className="SettingsList">
			<div className="container">
				<h2 className="SettingsList__title">Настройка</h2>
				<div className="SettingsList__content">
					{settingsData.map((item, index) => (
						<div
							key={index}
							className="SettingsCard"
						>
							
							<h3 className="SettingsCard__title">{item.title}</h3>
							{item.count && (
								<p className="SettingsCard__count">{item.count}</p>
							)}
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

export default SettingsList;