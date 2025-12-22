import { useState, useEffect } from "react";
import { Button } from "../../ui/button/button.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { CardBase } from "../../ui/card/card.jsx";

const OwnerChoose = ({
  navigateTo,
  ownerUid,
  lastNames = [],
  onOwnerUidChange
}) => {
  const [selectedOwner, setSelectedOwner] = useState(ownerUid ? [ownerUid] : []);

  // синхронизируем внутренний state с пропсом
  useEffect(() => {
    if (ownerUid && ownerUid !== selectedOwner[0]) {
      setSelectedOwner([ownerUid]);
    }
  }, [ownerUid]);

  const handleSelectChange = (selected) => {
    setSelectedOwner(selected);
    onOwnerUidChange?.(selected[0] || "");
  };

  const handleContinue = () => {
    if (selectedOwner.length === 1) {
      navigateTo("saveFile");
    }
  };

  return (
    <Layout orientation="vertical" gap="30px">
      <Layout orientation="vertical" gap="10px">
        <Text variant="h1">Выберите владельца группы</Text>
        <Text variant="header" dimmed>
          Владелец группы сможет редактировать данные группы.
        </Text>
      </Layout>

      <CardView
        orientation="vertical"
        select="single"
        selected={selectedOwner}
        onSelectChange={handleSelectChange}
        toggle={true} // гарантируем, что всегда будет выбран один
      >
        {lastNames.map((student, index) => (
          <CardBase key={student.uid} id={student.uid} title={student.name} gap="10px">
            <Text variant="header">
              {student.subgroup + 1}
            </Text>
          </CardBase>
        ))}
      </CardView>

      <Button
        onClick={handleContinue}
        variant="primary"
        disabled={selectedOwner.length !== 1}
      >
        Продолжить
      </Button>
    </Layout>
  );
};

export default OwnerChoose;
