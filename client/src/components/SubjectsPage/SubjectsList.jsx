import React, {useCallback, useEffect, useState} from "react";
import { CardView } from "../../components/ui/cardView/cardView.jsx";
import { CardStandart } from "../../components/ui/card/card.jsx";
import { Text } from "../../components/ui/text/text.jsx";


const SubjectsList = ({
  cardsData,
  groupFilter,
  searchQuery,
  orientation,
  scroll,
  selectedCards,
  toggleCardSelection,
  handleCardContextMenu
}) => {
  

  return (
    <CardView marginBottom="30px" orientation={orientation} scroll={scroll}
  
    
    >
      {cardsData
        .filter(card =>
          (groupFilter === "all" || card.additionalText === groupFilter) &&
          card.title.toLowerCase().includes((searchQuery || '').toLowerCase())
        )
        .map(card => (
          <CardStandart
            key={card.id}
            title={card.title}
            additionalText={card.additionalText}
            element={card.grade ? <Text variant="caption">{card.grade.label}</Text> : null}
            toggle={true}
            onClick={() => toggleCardSelection(card.id)}
            onContextMenu={(e) => {
              e.preventDefault(); // Важно! Предотвращаем стандартное контекстное меню браузера
              handleCardContextMenu(e, card); // Передаем событие с координатами
            }}
            colorScheme={selectedCards.has(card.id)
              ? null
              : (card.grade ? card.grade.color : card.color)}
            active  = {selectedCards.has(card.id)}
            shake={selectedCards.has(card.id)}
            style={{ cursor: 'context-menu' }}
          />
        ))}
    </CardView>
  );
};

export default SubjectsList;