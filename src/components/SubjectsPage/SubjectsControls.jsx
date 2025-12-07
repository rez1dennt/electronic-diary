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
		if (!isSelectMode) return "Выбрать";
		if (selectedCards.size === cardsData.length) return "Снять всех";
		if (selectedCards.size === 0) return "Выбрать всех";
		return `Выбрано ${selectedCards.size}`;
	};
	
	const getButtonVariant = () => isSelectMode ? "primary" : "border";
	
	
	const handleSelectButtonClick = () => {
		// 1️⃣ Если НЕ в режиме → включаем режим и выбираем всех
		if (!isSelectMode) {
			toggleSelectMode();
			toggleSelectAll();
			return;
		}
		
		// 2️⃣ Если выбраны ВСЕ → снять всех и выйти из режима
		if (selectedCards.size === cardsData.length) {
			toggleSelectAll();
			toggleSelectMode();
			return;
		}
		
		// 3️⃣ Если выбрано ЧАСТИЧНО → выбрать всех
		toggleSelectAll();
	};

  return (
    <Layout className="hide-on-mobile" orientation="vertical" marginBottom="15px" gap="15px">
      <Layout gap="10px">
	      
	      <Button
		      borderRadius="capsule"
		      isWide={true}
		      variant={getButtonVariant()}
		      onClick={handleSelectButtonClick}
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
