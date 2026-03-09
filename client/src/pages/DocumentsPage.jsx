import React from "react";
import { useNavigate } from "react-router-dom";

import ModalDocument from "../components/Modals/ModalDocument/ModalDocument.jsx";
import CheckDocuments from "../components/Modals/CheckDocuments/CheckDocuments.jsx";

import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";
import { CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";
import { SectionCountPrefab } from "../components/ui/Prefabs/prefab.section.jsx";

import { useModalActions } from "../context/modalContext.jsx";
import { useGroup } from "../context/GroupContext.jsx";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager.jsx";

import DocumentsSection from "../components/home/DocumentsSection/DocumentsSection.jsx";

const DocumentsPage = () => {
  const { openModal } = useModalActions();
  const navigate = useNavigate();
  const group = useGroup();

  const goBack = () => navigate(-1);

  // =========================
  // открыть создание документа
  // =========================
  const openDocuments = async () => {
    await openModal(
      ModalDocument,
      {
        tab: "ill",
        isModerator: true,
        group_uid: group.currentGroup.group_uid,
        student_uid: group.student_uid,
        onCreatedDocument: group.upsertDocument,
      },
      {
        title: "Новый документ",
        showNext: true,
        showBack: true,
        fullscreen: true,
      }
    );
  };

  // =========================
  // открыть просмотр документа
  // =========================
  const openCheckDocument = async (type, date, status, student_name, uid) => {
    await openModal(
      CheckDocuments,
      {
        mode: "moderator",
        type: type,
        date: date,
        status: status,
        student: student_name,
        group_uid: group.currentGroup.group_uid,
        uid: uid
      },
      {
        title: "Просмотр",
        showNext: false,
        showBack: false,
      }
    );
  };

  // =========================
  // разделение документов
  // =========================
  const requestDocs = group.documents.filter((doc) => doc.type === "REQUEST");

  const sinkDocs = group.documents.filter(
    (doc) => doc.state === "sink" && doc.type !== "REQUEST"
  );

  const absentDocs = group.documents.filter(
    (doc) => doc.state === "absent" && doc.type !== "REQUEST"
  );

  return (
    <ContentView
      orientation="vertical"
      isPage={true}
      handleBack={goBack}
      title="Документы"
    >
      <Layout orientation="vertical" className="no-content-view" gap="60px">
        {/* Создание документа */}
        <CardView orientation="horizontal">
          <CardStandartPrefab
            title="Создать"
            tip="Больничный Отсутствие"
            onClick={openDocuments}
          />
        </CardView>

        <Divider />

        <Layout as="section" orientation="vertical" className="section__default">
          <SectionCountPrefab
            header="Текущие"
            count={group.documents.length}
          />

          {group.currentGroup && (<DocumentsSection
            group_uid={group.currentGroup.group_uid}
            documents={group.documents}
            openCheckDocument={openCheckDocument}
            turnCategories={true}
          />)}

        </Layout>
      </Layout>
    </ContentView>
  );
};

export default DocumentsPage;
