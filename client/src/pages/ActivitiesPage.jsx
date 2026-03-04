import { useNavigate } from "react-router-dom";
import CreateReport
  from "../components/Modals/GroupPage/Report/Report.General.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";
import { SectionCountPrefab } from "../components/ui/Prefabs/prefab.section.jsx";
import ModalActive from  "../components/Modals/ModalActive/ModalActive.jsx"

import {
  CardStandartPrefab,
  CardTallPrefab,
} from "../components/ui/Prefabs/prefab.cards.jsx";
import {useModalActions} from "../context/modalContext.jsx";
import { useGroup } from "../context/GroupContext.jsx";

const ActivitiesPage = () => {
  const { openModal } = useModalActions();
  const navigate = useNavigate();
  const {currentGroup} = useGroup();
  
  const goBack = () => navigate(-1);
  
  

  
  const openNewActivity = async () => {
    
    await openModal(ModalActive, {
      tab: "invite",
      group_uid: currentGroup.group_uid
    }, {
      title: "Новая активность",
      showBack: true,
      showNext: false,
      fullscreen: true
    });
    
  };
  
  
  return (
    <ContentView orientation="vertical" isPage={true} 
    handleBack={goBack}
    title="Активности"
    >
      <Layout orientation="vertical" className="no-content-view" gap="60px">
      {/* Header */}
        <CardView orientation="horizontal" wrap="wrap">
            <CardStandartPrefab
              title="Создать"
              tip="Приглашение Опрос Сбор"
              onClick={openNewActivity}
            />
            <CardStandartPrefab
              title="Изменение"
              tip="Редактировать расписание"
            
            />
          </CardView>

        <Divider></Divider>
        
        {/* Изменения */}
        <Layout as="section" orientation="vertical" className="section__default">
          <SectionCountPrefab header="Изменения" count="3"></SectionCountPrefab>
          
          <CardView orientation="vertical">
            <CardStandartPrefab
              title="Основы алгоритмизации"
              tip="Вместо Дискретная математика"
            />
            <CardStandartPrefab
              title="Основы алгоритмизации"
              tip="Вместо Дискретная математика"
            />
            <CardStandartPrefab
              title="Основы алгоритмизации"
              tip="Вместо Дискретная математика"
            />
          </CardView>
        </Layout>
        
        {/* Приглашения */}
        <Layout as="section" orientation="vertical" className="section__default">
          <SectionCountPrefab header="Приглашения" count="1"></SectionCountPrefab>
          
          <CardView orientation="vertical">
            <CardStandartPrefab title="22 из 30" tip="Открыт вход" />
          </CardView>
        </Layout>
        
        {/* Активы */}
        <Layout as="section" orientation="vertical" className="section__default">
          <SectionCountPrefab header="Активы" count="2"></SectionCountPrefab>
          
          <CardView orientation="vertical">
            <CardTallPrefab
              state="СБОР"
              title="скидываемся за пиццу"
              tip="21 из 30"
            />
            
            <CardTallPrefab
              state="ОПРОС"
              title="что дарим куратору?"
              tip="21 из 30"
            />
          </CardView>
        </Layout>
      </Layout>
    </ContentView>
  );
};

export default ActivitiesPage;
