export const createUpdateCardGrade = (setCardsData) => (cardId, gradeLabel, gradeColor) => {
  setCardsData(prev =>
    prev.map(card =>
      card.id === cardId ? { ...card, grade: { label: gradeLabel, color: gradeColor } } : card
    )
  );
};

export const createHandleCardContextMenu = (openContextMenu, updateCardGrade) => (e, card) => {
  e.preventDefault();
  e.stopPropagation();

  const grades = [
    {label: "Отлично", color: "green"},
    {label: "Хорошо", color: "yellow"},
    {label: "Тройка", color: "orange"},
    {label: "Плохо", color: "red"}
  ];

  const absences = [
    {label: "Не был", color: "red"},
    {label: "Болеет", color: "blue"},
    {label: "По документу", color: "purple"}
  ];

  const menuItems = [
    {
      label: "Отметка",
      children: grades.map(g => ({
        label: g.label,
        color: g.color,
        onClick: () => updateCardGrade(card.id, g.label, g.color)
      }))
    },
    {
      label: "Отсутствие",
      children: absences.map(a => ({
        label: a.label,
        color: a.color,
        onClick: () => updateCardGrade(card.id, a.label, a.color)
      }))
    },
    {label: "Экзамен", onClick: () => updateCardGrade(card.id, "Экзамен", "default")}
  ];

  openContextMenu(e.clientX, e.clientY, menuItems, { textOnly: false });
};

export const createToggleCardSelection = (setSelectedCards, setIsSelectMode) => (cardId, isSelectMode) => {
  if (!isSelectMode) setIsSelectMode(true);
  setSelectedCards(prev => {
    const newSelected = new Set(prev);
    if (newSelected.has(cardId)) newSelected.delete(cardId);
    else newSelected.add(cardId);
    return newSelected;
  });
};

export const createToggleSelectAll = (selectedCards, cardsData, setSelectedCards, setIsSelectMode) => () => {
  if (selectedCards.size === cardsData.length) setSelectedCards(new Set());
  else setSelectedCards(new Set(cardsData.map(c => c.id)));
  setIsSelectMode(true);
};

export const createToggleSelectMode = (isSelectMode, setSelectedCards, setIsSelectMode) => () => {
  if (isSelectMode) {
    setSelectedCards(new Set());
    setIsSelectMode(false);
  } else setIsSelectMode(true);
};

export const computeFilteredSuggestions = (cardsData, searchQuery) => {
  return [...new Set(
    cardsData.map(c => c.title)
      .filter(title => title.toLowerCase().includes((searchQuery || '').toLowerCase()))
  )];
};

export const createHandleSelectGrade = (setCardsData, selectedCards) => (gradeLabel) => {
  setCardsData(prev =>
    prev.map(card => {
      if (selectedCards.has(card.id)) {
        let color = 'default';
        switch(gradeLabel) {
          case '5': color = 'green'; break;
          case '4': color = 'yellow'; break;
          case '3': color = 'orange'; break;
          case '2': color = 'red'; break;
          case 'Зачет': color = 'green'; break;
          case 'Незачет': color = 'red'; break;
          case 'Не был': color = 'red'; break;
          case 'По документу': color = 'purple'; break;
          default: color = 'default';
        }
        return { ...card, grade: { label: gradeLabel, color } };
      }
      return card;
    })
  );
};
