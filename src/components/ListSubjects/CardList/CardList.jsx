import "./CardList.scss"
import { CardView } from "../../ui/cardView/cardView.jsx";
import SubjectsCard from "../SubjectsCard/SubjectsCard.jsx";

import { ContentView } from "../../ui/ContentView/ContentView.jsx";


const CardList = () => {
	return (
		<ContentView>
			<CardView scroll={true}>
				<SubjectsCard />
				<SubjectsCard />
				<SubjectsCard />
				<SubjectsCard />
				<SubjectsCard />
				<SubjectsCard />
				<SubjectsCard />
				<SubjectsCard />

			</CardView>
		</ContentView>
	)
}

export default CardList;