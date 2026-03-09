import { Layout } from "../../ui/layout/layout.jsx";
import { SectionCountPrefab } from "../../ui/Prefabs/prefab.section.jsx";
import CheckDocuments from "../../Modals/CheckDocuments/CheckDocuments.jsx";
import { useModalActions } from "../../../context/modalContext.jsx";
import { useGroup } from "../../../context/GroupContext.jsx";
import ModalDocument from "../../Modals/ModalDocument/ModalDocument.jsx";
import DocumentsSection from "../DocumentsSection/DocumentsSection.jsx";

const MyDocuments = ({ className }) => {
	const { openModal } = useModalActions();
	const group = useGroup();

	// 🔹 Проверка, что группа загружена
	const canOpenModal = !!group.currentGroup;

	const openCheckDocument = async (document, date, student_name) => {
		if (!canOpenModal) return; // блокируем пока группа не загрузилась
		await openModal(CheckDocuments, {
			mode: "student",
			type: document.state,
			date: date,
			status: document.type === "DOCUMENT" ? "view" : "request",
			student: student_name,
			group_uid: group.currentGroup.group_uid,
			uid: document.uid,
			start_date: document.start_date,
			end_date: document.end_date,
			documentKind: document.type,
			onUpsertDocument: group.upsertDocument,
			onRemoveDocument: group.removeDocument,
		}, {
			title: document.type === "REQUEST" ? "Заявка" : "Просмотр",
			showNext: false,
			showBack: false
		});
	};

	const openAddingDocument = async () => {
		if (!canOpenModal) return; // блокируем пока группа не загрузилась
		await openModal(ModalDocument, {
			group_uid: group.currentGroup.group_uid,
			student_uid: group.student_uid,
			docTab: "sink",
			onCreatedDocument: group.upsertDocument,
		}, {
			title: "Новый документ",
			showNext: false,
			showBack: false
		});
	};

	return (
		<Layout
			as="section"
			orientation="vertical"
			className={`section__default no-content-view ${className}`}
		>
			<SectionCountPrefab
				header="Документы"
				count={group.documents.length}
			/>

			{group.currentGroup && (
				<DocumentsSection
					group_uid={group.currentGroup.group_uid}
					documents={group.documents}
					student_uid={group.student_uid}
					openCheckDocument={openCheckDocument}
					isPersonal={true}
					openCreateDocument={openAddingDocument}
				/>
			)}
		</Layout>
	);
};

export default MyDocuments;
