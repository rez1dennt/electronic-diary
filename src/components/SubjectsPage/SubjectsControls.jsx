import React from "react";
import {Button} from "../ui/button/button.jsx";
import {FilterMenu, HelperMenu} from "../GradesPage/Menus/Menus.jsx"
import {ConnectableInput} from "../ui/InputConnected/InputConnected.jsx"
import "./SubjectsPage.scss"
import { Layout } from "../ui/layout/layout.jsx";

const SubjectsControls = ({
  isSelectMode,
  selectedCards,
  cardsData,
  toggleSelectAll,
  toggleSelectMode,
  setGroupFilter,
  searchQuery,
  setSearchQuery,
  filteredSuggestions
}) => {
  const getSelectButtonText = () => {
    if (!isSelectMode || selectedCards.size === 0) return `Выбрать`;
    if (selectedCards.size === cardsData.length) return "Снять всех";
    return `Выбрать ${selectedCards.size}`;
  };

  const getButtonVariant = () => {
    if (!isSelectMode && selectedCards.size === 0) return "border";
    return "primary";
  };

  return (
    <Layout className="hide-on-mobile" orientation="vertical" marginBottom="15px" gap="15px">
      <Layout gap="10px">
        <Button
          borderRadius="capsule"
          isWide={true}
          variant={getButtonVariant()}
          onClick={isSelectMode || selectedCards.size > 0 ? toggleSelectAll : toggleSelectMode}
        >
          {getSelectButtonText()}
        </Button>
        <FilterMenu onSelectGroup={setGroupFilter} />
        <HelperMenu />
      </Layout>

      <ConnectableInput
        id="student"
        placeholder="Поиск студента"
        variant="display"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        suggestions={filteredSuggestions}
      />
    </Layout>
  );
};

export default SubjectsControls;
