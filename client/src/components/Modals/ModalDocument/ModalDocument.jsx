import React from "react";
import {useModalActions} from "../../../context/modalContext.jsx";
import { useModalData } from "../../../hook/useModalData";
import { InputSuggestionsProvider } from "../../../context/InputSuggestionsContext.jsx";

import { Layout } from "../../ui/layout/layout.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { CardStandartPrefab } from "../../ui/Prefabs/prefab.cards.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import { SuggestionInputHeaderPrefab } from "../../ui/Prefabs/prefab.input.jsx";
import { Text } from "../../ui/text/text.jsx";
import "./ModalDocument.scss"

const TABS = ["ill", "absent"];

const TAB_META = {
  ill: {
    title: "Болеет",
    tip: "По справке",
  },
  absent: {
    title: "Отсутствует",
    tip: "Только по документу",
  },
};

const ModalDocument = ({step}) => {
  const { nextStep } = useModalActions();
  const { getField, setField } = useModalData();
  
  const tab = getField("docTab") || "ill";
  
  const setTab = React.useCallback(
    (next) => setField("docTab", next),
    [setField]
  );
  
  const renderTabCards = () => (
    <CardView  width="100%"  orientation="horizontal" className="modalDocument__tabRow">
      <CardStandartPrefab
        className="modalDocument__tabCard"
        title={TAB_META.ill.title}
        tip={TAB_META.ill.tip}
        isActive={tab === "ill"}
        onClick={() => setTab("ill")}
      />
      <CardStandartPrefab
        className="modalDocument__tabCard"
        title={TAB_META.absent.title}
        tip={TAB_META.absent.tip}
        isActive={tab === "absent"}
        onClick={() => setTab("absent")}
      />
    </CardView>
  );
  
  const renderForm = () => {
    if (tab === "ill") {
      return (
        <Layout orientation="vertical" gap="20px">
          <SuggestionInputHeaderPrefab
            id="ill_who"
            placeholder="кто болеет?"
            value={getField("illWho") || ""}
            onChange={(e) => setField("illWho", e.target.value)}
          />
          <SuggestionInputHeaderPrefab
            id="ill_from"
            placeholder="с какого числа?"
            value={getField("illFrom") || ""}
            onChange={(e) => setField("illFrom", e.target.value)}
          />
          <SuggestionInputHeaderPrefab
            id="ill_to"
            placeholder="до какого числа?"
            value={getField("illTo") || ""}
            onChange={(e) => setField("illTo", e.target.value)}
          />
          
          <Text dimmed={true} size="subtitle">
            Конечное число только <br />
            при наличии справки
          </Text>
        </Layout>
      );
    }
    
    return (
      <Layout orientation="vertical" gap="20px">
        <SuggestionInputHeaderPrefab
          id="abs_who"
          placeholder="кого нет?"
          value={getField("absWho") || ""}
          onChange={(e) => setField("absWho", e.target.value)}
        />
        <SuggestionInputHeaderPrefab
          id="abs_from"
          placeholder="с какого числа?"
          value={getField("absFrom") || ""}
          onChange={(e) => setField("absFrom", e.target.value)}
        />
        <SuggestionInputHeaderPrefab
          id="abs_to"
          placeholder="до какого числа?"
          value={getField("absTo") || ""}
          onChange={(e) => setField("absTo", e.target.value)}
        />
        <SuggestionInputHeaderPrefab
          id="abs_desc"
          placeholder="описание документа"
          value={getField("absDesc") || ""}
          onChange={(e) => setField("absDesc", e.target.value)}
        />
        
        <Text dimmed={true} size="subtitle">
          Описание документа при наличии
        </Text>
      </Layout>
    );
  };
  
  const renderBottomButtons = () => {
    if (tab === "absent") {
      return (
        <Layout orientation="vertical" gap="14px">
          <ButtonStandartPrefab variant="transparent" title="Уточнить" />
          <ButtonStandartPrefab title="Создать" />
        </Layout>
      );
    }
    
    return (
      <Layout orientation="vertical" gap="14px">
        <ButtonStandartPrefab title="Создать" />
      </Layout>
    );
  };
  
  const render = () => {
    switch (step) {
      case 0:
        return (
          <Layout
            orientation="vertical"
            space_between={true}
            gap="30px"
            className="modalDocument modal-layout no-content-view"
          >
            <Layout orientation="vertical" gap="30px">
              {renderTabCards()}
              {renderForm()}
            </Layout>
            
            <Layout className="modalDocument__bottom">
              {renderBottomButtons()}
            </Layout>
          </Layout>
        );
      
      case 1:
        return (
          <Layout orientation="vertical" gap="40px" className="modalDocument modal-layout no-content-view">
            <Layout orientation="vertical" gap="10px">
              <Text weight="semibold" size="header-card">Новый документ готов</Text>
              <Text weight="medium" size="default" dimmed={true}>
                Документ создан. Можете закрыть окно или поделиться.
              </Text>
            </Layout>
            
            <ButtonStandartPrefab title="Поделиться" onClick={nextStep} />
          </Layout>
        );
      
      default:
        return null;
    }
  };
  
  return (
    <InputSuggestionsProvider>
      <div className="modalDocumentRoot">
        {render()}
      </div>
    </InputSuggestionsProvider>
  );
};

ModalDocument.maxSteps = 2;
export default ModalDocument;
