import "./PersonalCardList.scss";


import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";

import { useNavigate } from "react-router-dom";
import { Layout } from "../../ui/layout/layout.jsx";


const PersonalCardList = () => {
	const navigate = useNavigate();

	const handleSubjectsPageClick = () => {
		navigate('/group/:groupId/grades');
	}
	
	return (
		<Layout orientation="vertical" >
			<CardView className= "PersonalCard__nav"  select="single" >
			<CardStandart className="hide-on-mobil" title= "Новая оценка" onClick={handleSubjectsPageClick}/>
				<CardStandart className="hide-on-mobile" title= "Сообщить..." />
				<CardStandart title= "Изменение" />
				<CardStandart title= "Посещаемость" />
				<CardStandart title= "Полный журнал" />
			</CardView>
		</Layout>

	);
}

export default PersonalCardList;