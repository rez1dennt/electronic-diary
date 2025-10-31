import "./PersonalCard.scss";

const PersonalCard = ({ title, isActive, onClick }) => {
	return (
		<div
			className={`PersonalCard ${isActive ? 'active' : ''}`}
			onClick={onClick}
		>
			<span className= "PersonalCard__title">{title}</span>
		</div>
	);
};

export default PersonalCard;