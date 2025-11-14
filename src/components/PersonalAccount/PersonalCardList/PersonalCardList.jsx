import "./PersonalCardList.scss";


import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {ContentView} from "../../ui/ContentView/ContentView.jsx";
import { useNavigate } from "react-router-dom";


const PersonalCardList = () => {
	const navigate = useNavigate();

	const handleSubjectsPageClick = () => {
		navigate('/subjectsPage');
	}
	
	return (
		<ContentView >
			<CardView marginBottom = "150px" select="single" >
			<CardStandart title= "Новая оценка" onClick={handleSubjectsPageClick}/>
				<CardStandart title= "Сообщить..." />
				<CardStandart title= "Изменение" />
				<CardStandart title= "Посещаемость" />
				<CardStandart title= "Полный журнал" />
			</CardView>
		</ContentView>

	);
}

export default PersonalCardList;