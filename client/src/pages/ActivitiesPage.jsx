import { useNavigate, useParams } from "react-router-dom";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";
import { ArrowLeftIcon } from "../components/ui/icons/icons.jsx";

import {
  CardStandartPrefab,
  CardTallPrefab,
} from "../components/ui/Prefabs/prefab.cards.jsx";

const ActivitiesPage = () => {
  const navigate = useNavigate();
  const { groupId } = useParams();
  
  const goBack = () => navigate(-1);
  
  const handleCreate = () => {
    // например: navigate(`/group/${groupId}/activities/create`);
  };
  
  const handleEdit = () => {
    // например: navigate(`/group/${groupId}/activities/edit`);
  };
  
  return (
    <ContentView orientation="vertical" isPage={true} gap="18px">
      {/* Header */}
      <Layout orientation="vertical" gap="12px">
        <Layout orientation="horizontal" align="center" gap="10px">
          <div onClick={goBack} style={{ cursor: "pointer" }}>
            <ArrowLeftIcon />
          </div>
          <Layout justify ="center">
            <Text as="h1" size="header" weight="semibold">
              Активности
            </Text>
          </Layout>
       
       
        </Layout>
        
        <CardView orientation="horizontal" wrap="wrap">
          <CardStandartPrefab
            title="Создать"
            tip="Приглашение Опрос Сбор"
            onClick={handleCreate}
          />
          <CardStandartPrefab
            title="Изменение"
            tip="Редактировать расписание"
            onClick={handleEdit}
          />
        </CardView>
      </Layout>
      
      {/* Изменения */}
      <Layout orientation="vertical" gap="10px">
        <Layout orientation="horizontal" align="center" gap="8px">
          <Text size="header-section" weight="semibold">
            Изменения
          </Text>
          <MetaText>3</MetaText>
        </Layout>
        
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
      <Layout orientation="vertical" gap="10px">
        <Layout orientation="horizontal" align="center" gap="8px">
          <Text size="header-section" weight="semibold">
            Приглашения
          </Text>
          <MetaText>1</MetaText>
        </Layout>
        
        <CardView orientation="vertical">
          <CardStandartPrefab title="22 из 30" tip="Открыт вход" />
        </CardView>
      </Layout>
      
      {/* Активы */}
      <Layout orientation="vertical" gap="10px">
        <Layout orientation="horizontal" align="center" gap="8px">
          <Text size="header-section" weight="semibold">
            Активы
          </Text>
          <MetaText>2</MetaText>
        </Layout>
        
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
    </ContentView>
  );
};

export default ActivitiesPage;
