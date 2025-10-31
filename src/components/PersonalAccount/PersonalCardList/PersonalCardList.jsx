import "./PersonalCardList.scss";
import PersonalCard from "../PersonalCard/PersonalCard.jsx";
import { useState } from "react";

const PersonalCardList = () => {
	const cardData = [
		"Новая оценка",
		"Сообщить",
		"Посещаемость",
		"Полный журнал"
	];
	
	// Состояние для активной карточки (хранит индекс или null)
	const [activeCardIndex, setActiveCardIndex] = useState(null);
	
	// Функция для обработки клика
	const handleCardClick = (index) => {
		// Если кликаем на уже активную карточку - деактивируем, иначе активируем новую
		setActiveCardIndex(activeCardIndex === index ? null : index);
	};
	
	return (
		<div className="PersonalCardList">
			<div className="container">
				<div className="PersonalCardList__content">
					{cardData.map((title, index) => (
						<PersonalCard
							key={index}
							title={title}
							isActive={activeCardIndex === index}
							onClick={() => handleCardClick(index)}
						/>
					))}
				</div>
			</div>
		</div>
	);
}

export default PersonalCardList;