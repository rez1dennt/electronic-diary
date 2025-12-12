import React from "react";
import { FloatPanelView } from "../../components/ui/FloatPanelView/FloatPanelView.jsx";
import { Pages, Dots } from "../../components/ui/PageView/PageView.jsx";
import { ContentView } from "../../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../../components/ui/layout/layout.jsx";
import { ConnectableInput } from "../../components/ui/InputConnected/InputConnected.jsx";
import { SuggestionsContainer } from "../../components/ui/InputConnected/SuggestionsContainer.jsx";
import { GradesKeyboard } from "../../components/GradesPage/Keyboard/Keyboard.jsx";
import { SelectIcon } from "../../components/ui/icons/icons.jsx";
import { Button } from "../../components/ui/button/button.jsx";

const SubjectsFloatPanel = ({
  pagedView,
  searchQuery,
  setSearchQuery,
  filteredSuggestions,
  handleSelectGrade
}) => {
  return (
    <FloatPanelView gap="40px" className="text__nowrap hide-on-desktop">
      <Pages pagedView={pagedView}>
        <ContentView orientation="vertical" gap="30px">
          <Layout orientation="vertical" gap="15px" className="no-content-view">
            <ConnectableInput
              id="student"
              placeholder="Поиск студента"
              variant="display"
              value={searchQuery || ""}
              onChange={(e) => setSearchQuery(e.target.value)}
              suggestions={filteredSuggestions}
            />
            <SuggestionsContainer activeId="student" scroll={true} />
          </Layout>

          <Layout orientation="vertical" gap="15px" className="no-content-view">
            <ConnectableInput id="lesson" placeholder="Лекция" variant="display"
                              suggestions={['Лекция','Практика','Тест','Самостоятельная','Экзамен']}
            />
            <SuggestionsContainer activeId="lesson" scroll={true} />
          </Layout>

          <Layout orientation="vertical" gap="15px" className="no-content-view">
            <ConnectableInput id="date" placeholder="день.месяц.год" variant="display"
                              suggestions={['Сегодня','Вчера','Понедельник','Вторник']}
            />
            <SuggestionsContainer activeId="date" scroll={true} />
          </Layout>
        </ContentView>
        <ContentView orientation="vertical" gap="20px">
          <Layout orientation="vertical" className="no-content-view" gap="15px">
            <Layout orientation="horizontal" gap="15px" space_between={true}>
              <ConnectableInput
                id="student"
                placeholder="Поиск студента"
                variant="display"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                suggestions={filteredSuggestions}
              />
              <Button variant="border" icon={<SelectIcon />} borderRadius="capsule" isFloating={true} />
            </Layout>
            <SuggestionsContainer activeId="student" scroll="true" />
          </Layout>
          <GradesKeyboard onSelectGrade={handleSelectGrade} />
        </ContentView>
      </Pages>
      <Dots pagedView={pagedView} />
    </FloatPanelView>
  );
};

export default SubjectsFloatPanel;
