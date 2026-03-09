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

	const openCheckDocument = async (type, date, status, uid) => {
		if (!canOpenModal) return; // блокируем пока группа не загрузилась
		await openModal(CheckDocuments, {
			mode: "student",
			type: type,
			date: date,
			status: status,
			uid: uid
		}, {
			title: status === "request" ? "Заявка" : "Просмотр",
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
