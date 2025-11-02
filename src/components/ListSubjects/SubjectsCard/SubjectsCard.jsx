import "./SubjectsCard.scss"
import { CardStandart } from "../../ui/card/card.jsx"

const SubjectsCard = ({
	                      id,
	                      title = "Айсин Рамиль",
	                      isSelected = false,
	                      onSelect
                      }) => {
	const handleClick = () => {
		onSelect(id)
	}
	
	return (
		<div
			className={`SubjectsCard ${isSelected ? 'SubjectsCard--selected' : ''}`}
			onClick={handleClick}
		>
			<CardStandart
				title={title}
				className={isSelected ? 'card--selected' : ''}
			/>
		
		</div>
	)
}

export default SubjectsCard