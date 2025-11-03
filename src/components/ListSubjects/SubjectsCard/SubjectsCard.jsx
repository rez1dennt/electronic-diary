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
			<CardStandart
				title={title}
				className={`SubjectsCard ${isSelected ? 'SubjectsCard--selected' : ''} ${isSelected ? 'card--selected' : ''}`}
				onClick={handleClick}
			/>
	)
}

export default SubjectsCard