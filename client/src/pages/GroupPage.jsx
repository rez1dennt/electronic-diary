import { useNavigate, useParams } from "react-router-dom";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { CardMetaPrefab, CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { useModalActions } from "../context/modalContext.jsx";
import { SectionCountPrefab } from "../components/ui/Prefabs/prefab.section.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";
import { ForwardCountLinkHeader } from "../components/ui/Prefabs/prefab.elements.jsx";
import CreateReport from "../components/Modals/GroupPage/Report/Report.General.jsx";
import { useGroup } from "../context/GroupContext.jsx";
import DocumentsSection from "../components/home/DocumentsSection/DocumentsSection.jsx";
import CheckDocuments from "../components/Modals/CheckDocuments/CheckDocuments.jsx";

const GroupPage = () => {
  const { openModal } = useModalActions();
  const navigate = useNavigate();
  const { groupId } = useParams();
  const group = useGroup();

  const openCheckDocument = async (document, date, student_name) => {
    if (!group.currentGroup) return;
    await openModal(
      CheckDocuments,
      {
        mode: "moderator",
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
      },
      {
        title: "Просмотр",
        showNext: false,
        showBack: false,
      }
    );
  };

  const handleSubjectsPageClick = () => {
    if (!group.disciplines?.length) {
      alert("Сначала добавьте хотя бы одну дисциплину");
      navigate(`/group/${groupId}/group/disciplines`);
      return;
    }

    navigate(`/group/${groupId}/group/grades`);
  };

  const handleModeratorsClick = () => {
    navigate(`/group/${groupId}/group/moderators`);
  };

  const handleActivitiesClick = () => {
    navigate(`/group/${groupId}/group/activities`);
  };

  const handleDocumentsClick = () => {
    navigate(`/group/${groupId}/group/documents`);
  };

  const openInvite = async () => {
    await openModal(CreateReport, {
      group: null,
      month: null,
      filetype: null,
      tab: "grades"
    }, {
      title: "Отчет",
      showBack: true,
      showNext: true,
      fullscreen: true,
    });
  };

  return (
    <ContentView orientation="vertical" isPage={true} hasBlur={false}>
      <Layout orientation="vertical" className="no-content-view" gap="60px">
        <Layout orientation="vertical" gap="60px" className="no-content-view">
          <CardView className="cardView_grid_2x2">
            <CardStandartPrefab title="Создать" tip="Активность документ" />
            <CardStandartPrefab title="Активности" tip="Приглашения Опросы Задания" onClick={handleActivitiesClick} />
            <CardStandartPrefab title="Отметки" tip="Выставить студентам" onClick={handleSubjectsPageClick} />
            <CardStandartPrefab title="Отчеты" tip="Отметки Посещения" onClick={openInvite} />
          </CardView>
        </Layout>

        <Divider />

        {/* documents */}
        <Layout as="section" orientation="vertical" className="section__default">
          <Layout onClick={handleDocumentsClick} style={{ cursor: "pointer" }}>
            <SectionCountPrefab header="Документы" count={group.documents.length} navigate="/documents" />
          </Layout>

          {group.currentGroup && (<DocumentsSection
            group_uid={group.currentGroup.group_uid}
            documents={group.documents}
            openCheckDocument={openCheckDocument}
            turnCategories={true}
          />)}
        </Layout>

        {/* moderators */}
        <Layout as="section" orientation="vertical" className="no-content-view section__default">
          <Layout onClick={handleModeratorsClick} style={{ cursor: "pointer" }}>
            <SectionCountPrefab header="Модераторы" count="3" navigate="/moderator" />
          </Layout>

          <CardView orientation="horizontal" scroll={true}>
            <CardMetaPrefab title="Архипова Полина">
              <MetaText>Все</MetaText>
              <MetaText>3 права</MetaText>
            </CardMetaPrefab>

            <CardMetaPrefab title="Шмыглев Иван">
              <MetaText>2 п/г</MetaText>
              <MetaText>2 права</MetaText>
            </CardMetaPrefab>
          </CardView>
        </Layout>

        {/* subgroups */}
        <Layout as="section" orientation="vertical" className="section__default">
          <SectionCountPrefab header="Подгруппы" count="2" navigate="/subgroup" />

          <CardView orientation="vertical">
            <CardStandartPrefab title="Первая подгруппа" tip="15 человек" />
            <CardStandartPrefab title="Вторая подгруппа" tip="15 человек" />
          </CardView>
        </Layout>

        {/* forward links */}
        <Layout as="section" orientation="vertical" className="section__default" gap="30px">
          <ForwardCountLinkHeader name="Студенты" count={group.ModeratorStudentsData.length} onClick={() => navigate(`/group/${groupId}/group/students`)} />
          <ForwardCountLinkHeader name="Сервисы" count="5" onClick={() => navigate(`/group/${groupId}/group/services`)} />
          <ForwardCountLinkHeader name="Дисциплины" count={group.disciplines.length} onClick={() => navigate(`/group/${groupId}/group/disciplines`)} />
        </Layout>
      </Layout>
    </ContentView>
  );
};

export default GroupPage;
