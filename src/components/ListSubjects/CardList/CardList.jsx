import "./CardList.scss"
import {CardView} from "../../ui/cardView/cardView.jsx";
import SubjectsCard from "../SubjectsCard/SubjectsCard.jsx";


const CardList = () => {
	return(
		<div className="cardList">
			<div className="container">
				<CardView>
					<SubjectsCard/>
					<SubjectsCard/>
					<SubjectsCard/>
					<SubjectsCard/>
					
				</CardView>
			</div>
		
		</div>
	)
}

export default CardList;