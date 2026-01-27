import {useNavigate, useParams} from "react-router-dom";
import {CardGrade} from "../components/ui/card/card.jsx";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import {CardView} from "../components/ui/CardViewer/cardView.jsx";
import {
  
  CardMetaPrefab,
  CardStandartPrefab, CardTallPrefab
} from "../components/ui/Prefabs/prefab.cards.jsx";
import {MetaText} from "../components/ui/TextMeta/TextMeta.jsx";
import {Text} from "../components/ui/text/text.jsx";

import {ArrowLeftIcon, PlusIcon} from "../components/ui/icons/icons.jsx";

const AdminPage = () => {
  const navigate = useNavigate();
  const {groupId} = useParams();
  
  const goBack = () => navigate(-1);
  
  const handleCreateModerator = () => {
    // тут можешь открыть модалку или перейти на страницу добавления
    // navigate(`/group/${groupId}/moderators/create`);
  };
  
  return (
    <ContentView
      orientation="vertical"
      isPage={true}
      gap="20px"
    >
      {/* Header */}
      <Layout
        align="center"
        space_between="true"
      >
        <Layout
          orientation="horizontal"
          align="center"
          gap="10px"
        >
          <div
            onClick={goBack}
            style={{cursor: "pointer"}}
          >
            {/* если нет иконки — замени на ← */}
            <ArrowLeftIcon />
          </div>
          <Layout justify="center">
            <Text
              as="h1"
              size="header"
              weight="semibold"
            >
              Модераторы
            </Text>
          </Layout>
        
        </Layout>
        
        <div
          onClick={handleCreateModerator}
          style={{cursor: "pointer"}}
        >
          {/* если нет иконки — замени на + */}
          <PlusIcon />
        </div>
      </Layout>
      
      {/* Main card */}
      <CardView orientation="vertical">
        <CardMetaPrefab title="Вероника Байсик">
          <Layout
            orientation="horizontal"
            gap="10px"
            style={{marginTop: "26px"}}
          >
            <MetaText>Все студенты</MetaText>
            <MetaText>3 права</MetaText>
          </Layout>
        </CardMetaPrefab>
      
      
      </CardView>
      
      
      {/* Recent */}
      <Layout
        orientation="vertical"
        gap="12px"
      >
        <Layout
          orientation="horizontal"
          align="center"
          gap="8px"
        >
          <Text
            size="header-section"
            weight="semibold"
          >
            Недавнее
          </Text>
          <MetaText>3</MetaText>
        </Layout>
        <Layout
          orientation="horizontal"
          align="center"
          gap="8px"
        >
          <Text
            size="caption"
            weight="medium"
          >
            Отметки
          </Text>
          <MetaText>2</MetaText>
        </Layout>
        
        <CardView
          orientation="horizontal"
          wrap="wrap"
        >
          <CardTallPrefab
            color="green"
            state="Вы"
            title={
              <Layout gap="10px">
                <span>Зачет</span>
                <MetaText>5</MetaText>
              </Layout>
            }
            tip="Математика"
          />
          
          <CardTallPrefab
            color="yellow"
            state="Вероника"
            title={
              <Layout
                align="center"
                gap="8px"
              >
                <span>→</span>
                <span>Тройка</span>
              </Layout>
            }
            tip="Иностранный язык"
          />
        </CardView>
        <Layout
          orientation="horizontal"
          align="center"
          gap="8px"
        >
          <Text
            size="caption"
            weight="medium"
          >
            Документы
          </Text>
          <MetaText>2</MetaText>
        </Layout>
        <CardView orientation="vertical">
          <CardStandartPrefab
            state="ИВАН"
            title="Журавлев Максим"
            tip="Болеет с 29 декабря"
          />
        </CardView>
        
        <Layout
          orientation="horizontal"
          align="center"
          gap="8px"
        >
          <Text
            size="caption"
            weight="medium"
          >
            Приглашения
          </Text>
          <MetaText>1</MetaText>
        </Layout>
        
        <CardView orientation="vertical">
          <CardStandartPrefab
            state="Вы"
            title="Вся группа"
            tip="Добавлено 21 декабря"
          />
        </CardView>
      
      
      </Layout>
    </ContentView>
  );
};

export default AdminPage;
