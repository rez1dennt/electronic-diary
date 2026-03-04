
import {CardView} from "../../ui/CardViewer/cardView.jsx"
import {Layout} from "../../ui/layout/layout.jsx";
import { SectionCountPrefab } from "../../ui/Prefabs/prefab.section.jsx";
import { CardTallPrefab } from "../../ui/Prefabs/prefab.cards.jsx";
import CheckDocuments from "../../Modals/CheckDocuments/CheckDocuments.jsx";
import { useModalActions } from "../../../context/modalContext.jsx";

const MyDocuments = ({className}) => {
	const { openModal } = useModalActions();

	const openCheckDocument = async (type, date, status) => {
		await openModal(CheckDocuments, {
			mode: "student",
			type: type,
			date: date,
			status: status,
	
		}, {
			title: status === "request" ? "Заявка" : "Просмотр",
			showNext: false,
			showBack: false
		});
	
	  };

	return (
		<Layout as="section" orientation="vertical" className={`section__default no-content-view ${className}`}>
			<SectionCountPrefab header="Документы" count="1"></SectionCountPrefab>

			<CardView scroll={true} orientation="horizontal">

				<CardTallPrefab onClick={() => openCheckDocument("sink", "с 10 октября", "request")} title="Больничный" state="ЗАЯВКА" tip="с 10 января"></CardTallPrefab>
			</CardView>
		</Layout>
	)
}

export default MyDocuments