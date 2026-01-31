import { useNavigate, useParams } from "react-router-dom";
import { CardGrade } from "../components/ui/card/card.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import {

  CardMetaPrefab,
  CardStandartPrefab, CardTallPrefab
} from "../components/ui/Prefabs/prefab.cards.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { Text } from "../components/ui/text/text.jsx";

import { ArrowLeftIcon, PlusIcon } from "../components/ui/icons/icons.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";
import { SectionCountPrefab } from "../components/ui/Prefabs/prefab.section.jsx";

const AdminPage = () => {
  const navigate = useNavigate();
  const { groupId } = useParams();

  const goBack = () => navigate(-1);

  const handleCreateModerator = () => {
    // тут можешь открыть модалку или перейти на страницу добавления
    // navigate(`/group/${groupId}/moderators/create`);
  };

  return (
    <ContentView
      orientation="vertical"
      isPage={true}
      handleBack={goBack}
      mobileTitle={<Text>Модераторы</Text>}
      desktopTitle={<Text>Модераторы</Text>}
    >

      <Layout orientation="vertical" className="no-content-view" gap="60px">
        {/* Main card */}
        <CardView orientation="vertical">
          <CardMetaPrefab title="Вероника Байсик" size="wide">
            <MetaText>Все студенты</MetaText>
            <MetaText>3 права</MetaText>
          </CardMetaPrefab>


        </CardView>

        <Divider/>

        {/* Recent */}
        <Layout as="section" orientation="vertical" className="section__default"
        >
          <SectionCountPrefab header="Недавнее" count="3"></SectionCountPrefab>

          <Layout orientation="vertical" gap="20px">
            <Layout align="center" gap="5px" className="sticky__scroll">
              <MetaText size="caption">Отметки</MetaText>
              <MetaText size="caption">2</MetaText>
            </Layout>

            <CardView
              orientation="horizontal"
            >
              <CardStandartPrefab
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

              <CardStandartPrefab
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
          </Layout>

          <Layout orientation="vertical" gap="20px">
            <Layout align="center" gap="5px" className="sticky__scroll">
              <MetaText size="caption">Документы</MetaText>
              <MetaText size="caption">1</MetaText>
            </Layout>

            <CardView orientation="vertical">
              <CardStandartPrefab
                state="ИВАН"
                title="Журавлев Максим"
                tip="Болеет с 29 декабря"
              />
            </CardView>
          </Layout>

          <Layout orientation="vertical" gap="20px">
            <Layout align="center" gap="5px" className="sticky__scroll">
              <MetaText size="caption">Приглашения</MetaText>
              <MetaText size="caption">1</MetaText>
            </Layout>

            <CardView orientation="vertical">
              <CardStandartPrefab
                state="Вы"
                title="Вся группа"
                tip="Добавлено 21 декабря"
              />
              <CardStandartPrefab
                state="Вы"
                title="Вся группа"
                tip="Добавлено 21 декабря"
              />
              <CardStandartPrefab
                state="Вы"
                title="Вся группа"
                tip="Добавлено 21 декабря"
              />
              <CardStandartPrefab
                state="Вы"
                title="Вся группа"
                tip="Добавлено 21 декабря"
              />
              <CardStandartPrefab
                state="Вы"
                title="Вся группа"
                tip="Добавлено 21 декабря"
              />
            </CardView>

          </Layout>


        </Layout>
      </Layout>
    </ContentView>
  );
};

export default AdminPage;
