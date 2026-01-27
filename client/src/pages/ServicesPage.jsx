import { useNavigate } from "react-router-dom";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";
import {
  ArrowLeftIcon, MaxIcon,
  PlusIcon,
  TelegramIcon, VkIcon
} from "../components/ui/icons/icons.jsx";

import { CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";
import { Button } from "../components/ui/button/button.jsx";

const ServicesPage = () => {
  const navigate = useNavigate();
  const goBack = () => navigate(-1);
  
  return (
    <ContentView orientation="vertical" isPage={true} gap="18px">
      {/* Header */}
      <Layout orientation="horizontal" align="center" space_between={true}>
        <Layout orientation="horizontal" align="center" gap="10px">
          <div onClick={goBack} style={{ cursor: "pointer" }}>
            <ArrowLeftIcon />
          </div>
          <Layout justify="center">
            <Text as="h1" size="header" weight="semibold">
              Сервисы
            </Text>
          </Layout>
        
        </Layout>
        
        <div style={{ cursor: "pointer" }}>
          <PlusIcon />
        </div>
      </Layout>
      
   
      
      {/* Чаты */}
      <Layout orientation="vertical" gap="10px">
        <div style={{ alignSelf: "flex-start" }}>
          <MetaText>Чаты</MetaText>
        </div>
       
        <CardView orientation="vertical">
          <CardStandartPrefab title="неумные" />
          <CardStandartPrefab title="вдошники" />
          <CardStandartPrefab title="вдо-21"  />
        
        </CardView>
      </Layout>
      
      {/* Задания */}
      <Layout orientation="vertical" gap="10px">
        <div style={{ alignSelf: "flex-start" }}>
          <MetaText>Задания</MetaText>
        </div>
        <CardView orientation="vertical">
          <CardStandartPrefab title="вдо-21 дз" tip="" />
        </CardView>
      </Layout>
      
      {/* Каналы */}
      <Layout orientation="vertical" gap="10px">
        <div style={{ alignSelf: "flex-start" }}>
          <MetaText>Каналы</MetaText>
        </div>
        <CardView orientation="vertical">
          <CardStandartPrefab title="что такое кэи?" tip="" />
        </CardView>
      </Layout>
      
      {/* Расписание */}
      <Layout orientation="vertical" gap="10px">
        <div style={{ alignSelf: "flex-start" }}>
          <MetaText>Расписание</MetaText>
        </div>
        <CardView orientation="vertical">
          <CardStandartPrefab title="УлГТУ" tip="" />
        </CardView>
      </Layout>
      
      {/* Поиск (кнопка снизу) */}
      <Layout justify = "flex-start" style={{ marginTop: "8px" }}>
        <Button variant="transparent" onClick={() => {}}>
          Поиск
        </Button>
      </Layout>
    </ContentView>
  );
};

export default ServicesPage;
