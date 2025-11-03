import {useState} from "react"
import Subjects from "/src/components/ListSubjects/Subjects/Subjects.jsx"
import SubjectsCard from "/src/components/ListSubjects/SubjectsCard/SubjectsCard.jsx"
import SubjectsFooter from "/src/components/ListSubjects/SubjectsFooter/SubjectsFooter.jsx"
import {Layout} from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/cardView/cardView.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";


const SubjectsPage = () => {
	const [selectedCards, setSelectedCards] = useState([])
	const [currentDate] = useState(new Date().toLocaleDateString('ru-RU'))
	
	const cardsData = [
		{id: 1, title: "Айсин Рамиль"},
		{id: 2, title: "Иванов Иван"},
		{id: 3, title: "Петрова Анна"},
		{id: 4, title: "Сидоров Петр"},
		{id: 5, title: "Сидоров Петр"},
		{id: 6, title: "Сидоров Петр"},
		{id: 7, title: "Сидоров Петр"},
		{id: 8, title: "Сидоров Петр"}
	]
	
	const handleCardSelect = (cardId) => {
		setSelectedCards(prev =>
			prev.includes(cardId)
				? prev.filter(id => id !== cardId)
				: [...prev, cardId]
		)
	}
	
	const handleSelectAll = () => {
		setSelectedCards(
			selectedCards.length === cardsData.length
				? []
				: cardsData.map(card => card.id)
		)
	}
	
	const handleViewChange = () => {
		console.log("Change view")
	}
	
	return (
		<div className="SubjectsPage">
			<Subjects
				date={currentDate}
				subjectName="Информационные технологии"
				onViewChange={handleViewChange}
			/>
			
			<ContentView marginTop = "60px">
				<CardView scroll={true}>
					{cardsData.map(card => (
						<SubjectsCard
							key={card.id}
							id={card.id}
							title={card.title}
							isSelected={selectedCards.includes(card.id)}
							onSelect={handleCardSelect}
						/>
					))}
				</CardView>
			
			
			</ContentView>
			
			<SubjectsFooter
				selectedCount={selectedCards.length}
				totalCount={cardsData.length}
				onSelectAll={handleSelectAll}
			/>
		</div>
	)
}

export default SubjectsPage