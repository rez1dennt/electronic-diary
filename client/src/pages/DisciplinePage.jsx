import { useNavigate } from "react-router-dom";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";
import { ButtonMicroPrefab } from "../components/ui/Prefabs/prefab.buttons.jsx";
import { useGroup } from "../context/GroupContext.jsx";
import { useModalActions } from "../context/modalContext";
import NewDisciplineModal from "../components/Modals/NewDiscipline/NewDiscipline.jsx";

const DisciplinePage = () => {
  const navigate = useNavigate();
  const goBack = () => navigate(-1);

  const { disciplines, currentGroup, upsertDisciplines } = useGroup();
  const { openModal } = useModalActions();

  const openAddDiscipline = async () => {
    await openModal(NewDisciplineModal, {
      group_uid: currentGroup.group_uid,
      onCreatedDisciplines: upsertDisciplines,
    });
  };

  return (
    <ContentView
      orientation="vertical"
      isPage={true}
      handleBack={goBack}
      title="Дисциплины"
      toolsBar={
        <>
          <ButtonMicroPrefab variant="inverted" onClick={openAddDiscipline}>
            +
          </ButtonMicroPrefab>
        </>
      }
    >
      <CardView orientation="vertical">
        {disciplines.map((discipline, index) => (
          <CardStandartPrefab
            key={index}
            title={discipline.name}
            className="prefab__card_horizontal prefab__card_capsule"
          />
        ))}
      </CardView>
    </ContentView>
  );
};

export default DisciplinePage;
