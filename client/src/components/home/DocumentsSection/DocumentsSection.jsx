import React from "react";
import { DatabaseManager } from "../../Plugins/Storage/DatabaseManager";

import { CardView } from "../../ui/CardViewer/cardView";
import { CardTallPrefab } from "../../ui/Prefabs/prefab.cards";
import { Layout } from "../../ui/layout/layout";
import { MetaText } from "../../ui/TextMeta/TextMeta";

import { formatDateRU } from "../../Plugins/Functions";

const DocumentsSection = ({
    group_uid,
    documents = [],
    student_uid,
    openCheckDocument,
    openCreateDocument,
    isPersonal = false,
    turnCategories = false,
}) => {

    const [studentsMap, setStudentsMap] = React.useState({});

    // =========================
    // загрузка студентов
    // =========================
    React.useEffect(() => {

        if (isPersonal) return;

        const loadStudents = async () => {

            const groupData = await DatabaseManager.get(
                "data",
                group_uid
            );

            if (!groupData?.students) return;

            const map = {};

            groupData.students.forEach((s) => {
                map[s.uid] = s.name;
            });

            setStudentsMap(map);

        };

        loadStudents();

    }, [group_uid, isPersonal]);

    // =========================
    // фильтр документов
    // =========================

    const filteredDocs = React.useMemo(() => {

        if (isPersonal) {
            return documents.filter(
                (doc) => doc.student_uid === student_uid
            );
        }

        return documents;

    }, [documents, student_uid, isPersonal]);

    // =========================
    // категории
    // =========================

    const requestDocs = React.useMemo(() =>
        filteredDocs.filter((doc) => doc.type === "REQUEST"),
        [filteredDocs]
    );

    const sinkDocs = React.useMemo(() =>
        filteredDocs.filter(
            (doc) => doc.state === "sink" && doc.type !== "REQUEST"
        ),
        [filteredDocs]
    );

    const absentDocs = React.useMemo(() =>
        filteredDocs.filter(
            (doc) => doc.state === "absent" && doc.type !== "REQUEST"
        ),
        [filteredDocs]
    );

    // =========================
    // карточка документа
    // =========================

    const renderCard = (doc) => {

        const studentName =
            studentsMap[doc.student_uid] || "Неизвестно";

        const title = isPersonal
            ? doc.state === "sink"
                ? "Больничный"
                : "Отсутствие"
            : studentName;

        let dateRender;
        if (doc.end_date) {
            dateRender = `${formatDateRU(doc.start_date, false)} – ${formatDateRU(doc.end_date, false)}`
        } else {
            dateRender = `с ${formatDateRU(doc.start_date, false)}`
        }

        return (
            <CardTallPrefab
                key={doc.uid}
                title={title}
                tip={dateRender}
                state={
                    !turnCategories && doc.type === "REQUEST"
                        ? "заявка"
                        : ""
                }
                onClick={() =>
                    openCheckDocument(
                        doc.state,
                        dateRender,
                        doc.type === "DOCUMENT" ? "view" : "request",
                        studentName,
                        doc.uid
                    )
                }
            />
        );
    };

    // =========================
    // если категории выключены
    // =========================

    if (!turnCategories) {
        return (
            <CardView orientation="horizontal">
                <CardTallPrefab
                    key="newDoc"
                    title="+ Новый документ"
                    tip="Создайте новый"
                    onClick={() =>
                        openCreateDocument(
                        )
                    }
                />
                {filteredDocs.map(renderCard)}
                
            </CardView>
        );
    }

    // =========================
    // категории включены
    // =========================

    return (
        <>

            {requestDocs.length > 0 && (
                <>
                    <Layout align="center" gap="5px">
                        <MetaText size="caption">Заявки</MetaText>
                        <MetaText size="caption">{requestDocs.length}</MetaText>
                    </Layout>

                    <CardView orientation="vertical">
                        {requestDocs.map(renderCard)}
                    </CardView>
                </>
            )}

            {sinkDocs.length > 0 && (
                <>
                    <Layout align="center" gap="5px">
                        <MetaText size="caption">Больничные</MetaText>
                        <MetaText size="caption">{sinkDocs.length}</MetaText>
                    </Layout>

                    <CardView orientation="vertical">
                        {sinkDocs.map(renderCard)}
                    </CardView>
                </>
            )}

            {absentDocs.length > 0 && (
                <>
                    <Layout align="center" gap="5px">
                        <MetaText size="caption">Отсутствия</MetaText>
                        <MetaText size="caption">{absentDocs.length}</MetaText>
                    </Layout>

                    <CardView orientation="vertical">
                        {absentDocs.map(renderCard)}
                    </CardView>
                </>
            )}

        </>
    );
};

export default DocumentsSection;