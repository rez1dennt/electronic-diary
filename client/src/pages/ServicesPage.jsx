import { useNavigate } from "react-router-dom";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";
import { ButtonMicroPrefab } from "../components/ui/Prefabs/prefab.buttons.jsx";
import { useState } from "react";

const ServicesPage = () => {
  const navigate = useNavigate();
  const goBack = () => navigate(-1);

  // =========================
  // 🔹 ФЕЙКОВЫЕ ДАННЫЕ
  // =========================
  const [sections] = useState([
    {
      name: "Чаты",
      items: [
        { title: "неумные" },
        { title: "вдошники" },
        { title: "вдо-21" },
      ],
    },
    {
      name: "Задания",
      items: [
        { title: "вдо-21 дз" },
      ],
    },
    {
      name: "Каналы",
      items: [
        { title: "что такое кэи?" },
      ],
    },
    {
      name: "Расписание",
      items: [
        { title: "УлГТУ" },
      ],
    },
  ]);

  return (
    <ContentView
      orientation="vertical"
      isPage={true}
      handleBack={goBack}
      title="Сервисы"
      toolsBar={
        <>
          <ButtonMicroPrefab variant="inverted">
            +
          </ButtonMicroPrefab>
        </>
      }
    >
      <CardView orientation="vertical">
        {sections.map((section, index) => (
          <div key={index}>
            {section.name && (
              <MetaText className="sticky__scroll">
                {section.name}
              </MetaText>
            )}

            <Layout orientation="vertical" gap="8px">
              {section.items.map((item, i) => (
                <CardStandartPrefab
                  key={i}
                  title={item.title}
                  className="prefab__card_horizontal prefab__card_capsule"
                />
              ))}
            </Layout>
          </div>
        ))}
      </CardView>
    </ContentView>
  );
};

export default ServicesPage;