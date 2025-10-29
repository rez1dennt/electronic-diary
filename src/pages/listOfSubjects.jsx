
import CardList from "../components/ListSubjects/CardList/CardList.jsx";
import Subjects from "../components/ListSubjects/Subjects/Subjects.jsx";
import SubjectsFooter from "../components/ListSubjects/SubjectsFooter/SubjectsFooter.jsx";



const listOfSubjects = () => {
	return (
		<>
	
			<Subjects/>
			<CardList/>
			<SubjectsFooter/>
		</>
	)
}

export default listOfSubjects;