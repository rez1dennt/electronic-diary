import "./CardList.scss"
import SubjectsCard from "../SubjectsCard/SubjectsCard.jsx";


const CardList = () => {
	return(
		<div className="cardList">
			<div className="container">
				<div className="cardList__content">
					<SubjectsCard/>
					<SubjectsCard/>
					<SubjectsCard/>
					<SubjectsCard/>
					<SubjectsCard/>
					
				</div>
			</div>
		
		</div>
	)
}

export default CardList;