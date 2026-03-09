import React from "react";
import { useModalActions } from "../../../context/modalContext.jsx";
import { useModalData } from "../../../hook/useModalData";

import { Layout } from "../../ui/layout/layout.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { CardStandartPrefab } from "../../ui/Prefabs/prefab.cards.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import { SuggestionInputHeaderPrefab } from "../../ui/Prefabs/prefab.input.jsx";
import { Text } from "../../ui/text/text.jsx";

import "./ModalDocument.scss";

import { useInputStore } from "../../../hook/useInputStore.Hooks.jsx";
import { DocumentServiceInstance } from "../../../api/services/documentService.jsx";
import { DatabaseManager } from "../../Plugins/Storage/DatabaseManager.jsx";

const TAB_META = {
  ill: {
    title: "Болеет",
    titleStudent: "Болею",
    tip: "По справке",
  },
  absent: {
    title: "Отсутствует",
    titleStudent: "Буду отсутствовать",
    tip: "Только по документу",
  },
};

const ModalDocument = ({ step }) => {
  const store = useInputStore();
  const { nextStep, closeModal } = useModalActions();
  const { getField, setField } = useModalData();

  const [tab, setTab] = React.useState(() => getField("docTab") ?? "sink");
  const tabRef = React.useRef(tab);
  const isModerator = getField("isModerator") || false;

  const studentsRef = React.useRef([]);
  const [suggestions, setSuggestions] = React.useState([]);

  const group_uid = getField("group_uid");

  const changeTab = (value) => {
    tabRef.current = value; // всегда актуальное значение
    setTab(value);          // обновляет UI
    setField("docTab", value);
  };

  // =========================
  // загрузка студентов
  // =========================
  React.useEffect(() => {
    const loadStudents = async () => {
      try {
        if (!group_uid) return;

        const groupData = await DatabaseManager.get("data", group_uid);

        if (groupData?.students?.length) {
          studentsRef.current = groupData.students;
          setSuggestions(groupData.students.map((s) => s.name));
        }
      } catch (e) {
        console.error("Students load error:", e);
      }
    };

    loadStudents();
  }, [group_uid]);

  // =========================
  // проверка даты dd.mm.yy
  // =========================
  const isValidDate = (value) => {
    if (!value) return false;
    const regex = /^\d{2}\.\d{2}\.\d{2}$/;
    return regex.test(value);
  };

  // =========================
  // создание документа
  // =========================
  const handleNew = async () => {
    try {
      const group_uid = getField("group_uid");

      let student_uid = null;

      if (!isModerator) {
        student_uid = getField("student_uid");
      } else {
        const name = store.getValue("who");
        const student = studentsRef.current.find((s) => s.name === name);

        if (!student) {
          console.warn("Student not found");
          return;
        }

        student_uid = student.uid;
      }

      const start_date = store.getValue("from");
      const end_date = store.getValue("to") || null;
      const description = store.getValue("desc") || null;

      if (!isValidDate(start_date)) {
        console.warn("Invalid start date format");
        return;
      }

      if (end_date && !isValidDate(end_date)) {
        console.warn("Invalid end date format");
        return;
      }

      const document_type = tabRef.current;

      const res = await DocumentServiceInstance.createDocument(
        group_uid,
        student_uid,
        document_type,
        description,
        start_date,
        end_date
      );

      if (res.success) {
        const onCreatedDocument = getField("onCreatedDocument");

        if (res.document) {
          onCreatedDocument?.(res.document);
        }

        closeModal(res.document || true);
      }

    } catch (e) {
      console.log(e);
    }
  };

  // =========================
  // вкладки
  // =========================
  const renderTabCards = () => (
    <CardView
      width="100%"
      orientation="horizontal"
      className="modalDocument__tabRow"
    >
      <CardStandartPrefab
        className="modalDocument__tabCard"
        title={isModerator ? TAB_META.ill.title : TAB_META.ill.titleStudent}
        tip={TAB_META.ill.tip}
        isActive={tab === "sink"}
        onClick={() => changeTab("sink")}
      />

      <CardStandartPrefab
        className="modalDocument__tabCard"
        title={isModerator ? TAB_META.absent.title : TAB_META.absent.titleStudent}
        tip={TAB_META.absent.tip}
        isActive={tab === "absent"}
        onClick={() => changeTab("absent")}
      />
    </CardView>
  );

  // =========================
  // форма
  // =========================
  const renderForm = () => {
    if (tab === "sink") {
      return (
        <Layout orientation="vertical" gap="20px">
          {isModerator && (
            <SuggestionInputHeaderPrefab
              id="who"
              placeholder="кто болеет?"
              suggestions={suggestions}
            />
          )}

          <SuggestionInputHeaderPrefab
            id="from"
            placeholder="с какого числа?"
          />

          {isModerator && (
            <SuggestionInputHeaderPrefab
              id="to"
              placeholder="до какого числа?"
            />
          )}

          {isModerator && (
            <Text dimmed={true} size="default">
              Конечное число только <br />
              при наличии справки
            </Text>
          )}
        </Layout>
      );
    }

    return (
      <Layout orientation="vertical" gap="20px">
        {isModerator && (
          <SuggestionInputHeaderPrefab
            id="who"
            placeholder="кого нет?"
            suggestions={suggestions}
          />
        )}

        <SuggestionInputHeaderPrefab
          id="from"
          placeholder="с какого числа?"
        />

        <SuggestionInputHeaderPrefab
          id="to"
          placeholder="до какого числа?"
        />

        <SuggestionInputHeaderPrefab
          id="desc"
          placeholder="описание документа"
        />

        <Text dimmed={true} size="default">
          Описание документа при наличии
        </Text>
      </Layout>
    );
  };

  // =========================
  // кнопки
  // =========================
  const renderBottomButtons = () => (
    <Layout orientation="vertical" gap="14px">
      <ButtonStandartPrefab title="Создать" onClick={handleNew} />
    </Layout>
  );

  // =========================
  // шаги модалки
  // =========================
  const render = () => {
    switch (step) {
      case 0:
        return (
          <Layout
            orientation="vertical"
            space_between={true}
            gap="30px"
            className="modalDocument no-content-view"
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
          <Layout orientation="vertical" gap="40px">
            <Layout orientation="vertical" gap="10px">
              <Text weight="semibold" size="header-card">
                Новый документ готов
              </Text>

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

  return render();
};

ModalDocument.maxSteps = 2;

export default ModalDocument;
