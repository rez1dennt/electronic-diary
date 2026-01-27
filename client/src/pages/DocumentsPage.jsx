import { useNavigate, useParams } from "react-router-dom";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";
import { ArrowLeftIcon } from "../components/ui/icons/icons.jsx";
import { CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";

const DocumentsPage = () => {
  const navigate = useNavigate();
  const { groupId } = useParams();
  
  const goBack = () => navigate(-1);
  
  const handleCreate = () => {
    // например: navigate(`/group/${groupId}/documents/create`);
  };
  
  return (
    <ContentView orientation="vertical" isPage={true} gap="18px">
      {/* Header */}
      <Layout orientation="vertical" gap="12px">
        <Layout orientation="horizontal" align="center" gap="10px">
          <div onClick={goBack} style={{ cursor: "pointer" }}>
            <ArrowLeftIcon />
          </div>
          <Layout justify = "center">
            <Text as="h1" size="header" weight="semibold">
              Документы
            </Text>
          </Layout>
         
        </Layout>
        
        {/* Create card */}
        <CardView orientation="horizontal">
          <CardStandartPrefab
            title="Создать"
            tip="Больничный Отсутствие"
            onClick={handleCreate}
          />
        </CardView>
      </Layout>
      
      {/* Текущие */}
      <Layout orientation="vertical" gap="10px">
        <Layout orientation="horizontal" align="center" gap="8px">
          <Text size="header-section" weight="semibold">
            Текущие
          </Text>
          <MetaText>3</MetaText>
        </Layout>
        
        {/* Больничные */}
        <Layout orientation="horizontal" align="center" gap="8px">
          <MetaText>Больничные</MetaText>
          <MetaText>2</MetaText>
        </Layout>
        
        <CardView orientation="vertical">
          <CardStandartPrefab title="Айсин Рамиль" tip="С 21 декабря" />
          <CardStandartPrefab title="Архипова Полина" tip="С 29 декабря" />
        </CardView>
        
        {/* Отсутствия */}
        <Layout orientation="horizontal" align="center" gap="8px" style={{ marginTop: "6px" }}>
          <MetaText>Отсутствия</MetaText>
          <MetaText>1</MetaText>
        </Layout>
        
        <CardView orientation="vertical">
          <CardStandartPrefab title="Аникина Дарья" tip="10 — 14 декабря, кроме 12" />
        </CardView>
      </Layout>
    </ContentView>
  );
};

export default DocumentsPage;
