import "./PersonalCardList.scss";

import { useState } from "react";
import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {ContentView} from "../../ui/ContentView/ContentView.jsx";


const PersonalCardList = () => {
	
	return (
		<ContentView >
			<CardView marginBottom = "150px" select="single" >
			<CardStandart title= "Новая оценка" />
				<CardStandart title= "Сообщить..." />
				<CardStandart title= "Изменение" />
				<CardStandart title= "Посещаемость" />
				<CardStandart title= "Полный журнал" />
			</CardView>
		</ContentView>

	);
}

export default PersonalCardList;