import { useNavigate} from "react-router-dom";
import CreateReport
  from "../components/Modals/GroupPage/Report/Report.General.jsx";
import ModalDocument
  from "../components/Modals/ModalDocument/ModalDocument.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";
import { ArrowLeftIcon } from "../components/ui/icons/icons.jsx";
import { CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";
import { SectionCountPrefab } from "../components/ui/Prefabs/prefab.section.jsx";
import {useModalActions} from "../context/modalContext.jsx";
import CheckDocuments from "../components/Modals/CheckDocuments/CheckDocuments.jsx";

const DocumentsPage = () => {
  const { openModal } = useModalActions();
  const navigate = useNavigate();
 
  
  const goBack = () => navigate(-1);
  
  const openDocuments = async () => {
    await openModal(ModalDocument, {
      tab: "ill" ,// absent
      
    }, {
      title: "Новый документ",
      showNext: true,
      showBack: true,
      fullscreen: true
    });
   
  };

  const openCheckDocument = async () => {
    await openModal(CheckDocuments, {
      mode: "student",
      type: "sink",
      date: "с 10 октября",
      status: "view",
      student: "Айсин Рамиль"

    }, {
      title: "Просмотр",
      showNext: false,
      showBack: false
    });

  };
  
  
  
  return (
    <ContentView
      orientation="vertical"
      isPage={true}
      handleBack = {goBack}
      title="Документы"
    >
      <Layout orientation="vertical" className="no-content-view" gap="60px">
        <CardView orientation="horizontal">
          <CardStandartPrefab
            title="Создать"
            tip="Больничный Отсутствие"
            onClick = {openDocuments}
          />
        </CardView>
        
        <Divider/>
        
        <Layout as="section" orientation="vertical" className="section__default">
          <SectionCountPrefab header="Текущие" count="3"/>
          
          {/* Больничные */}
          <Layout align="center" gap="5px">
            <MetaText size="caption">Больничные</MetaText>
            <MetaText size="caption">2</MetaText>
          </Layout>
          
          <CardView orientation="vertical">
            <CardStandartPrefab onClick={openCheckDocument} title="Айсин Рамиль" tip="С 21 декабря" />
            <CardStandartPrefab title="Архипова Полина" tip="С 29 декабря" />
          </CardView>
          
          {/* Отсутствия */}
          <Layout align="center" gap="5px">
            <MetaText size="caption">Отсутствия</MetaText>
            <MetaText size="caption">1</MetaText>
          </Layout>
          
          <CardView orientation="vertical">
            <CardStandartPrefab title="Аникина Дарья" tip="10 — 14 декабря, кроме 12" />
          </CardView>
        </Layout>
      </Layout>
    </ContentView>
  );
};

export default DocumentsPage;
