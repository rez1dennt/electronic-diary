import { useNavigate } from "react-router-dom";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";
import { useGroup } from "../context/GroupContext.jsx";
import { useState, useEffect, useRef } from "react";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager.jsx";
import { ButtonMicroPrefab } from "../components/ui/Prefabs/prefab.buttons.jsx";
import { useAuth } from "../hook/useAuth.jsx";

const StudentsPage = () => {
    const navigate = useNavigate();
    const goBack = () => navigate(-1);
    const { ModeratorStudentsData, currentGroup } = useGroup();
    const { loadUserGroups } = useAuth();
    const { loadGroupSession } = useGroup();

    const [subgroups, setSubgroups] = useState([]);
    const fileInputRef = useRef(null);

    // =====================================================
    // 🔹 загрузка подгрупп
    // =====================================================
    useEffect(() => {
        const loadSubgroups = async () => {
            if (!currentGroup?.group_uid) return;

            try {
                const localData = await DatabaseManager.get("data", currentGroup.group_uid);
                setSubgroups(localData?.subgroups || []);
            } catch (e) {
                console.warn("Failed to load subgroups:", e);
            }
        };

        loadSubgroups();
    }, [currentGroup]);

    // =====================================================
    // 📂 Открыть выбор файла
    // =====================================================
    const handleOpenFileDialog = () => {
        fileInputRef.current?.click();
    };

    // =====================================================
    // 📥 Обработка выбранного файла
    // =====================================================
    const handleFileSelected = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            const text = await file.text();
            const jsonData = JSON.parse(text);

            if (!currentGroup?.group_uid) {
                alert("Группа не выбрана");
                return;
            }

            // сохраняем в IndexedDB
            await DatabaseManager.set("data", currentGroup.group_uid, jsonData);
            loadGroupSession(currentGroup.group_uid);

            // обновляем локально
            setSubgroups(jsonData?.subgroups || []);
            
        } catch (err) {
            console.error("Ошибка загрузки файла:", err);
            alert("Ошибка чтения JSON файла");
        }

        // сброс input чтобы можно было загрузить тот же файл снова
        event.target.value = "";
    };

    // =====================================================
    // 🔹 если подгрупп нет — показываем всех студентов
    // =====================================================
    const hasSubgroups = subgroups && subgroups.length > 0;

    const grouped = hasSubgroups
        ? subgroups
            .map((name, index) => {
                const groupStudents = ModeratorStudentsData
                    .filter((s) => Number(s.subgroup_index) === index)
                    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
                return { name, index, students: groupStudents };
            })
            .filter((g) => g.students.length > 0)
        : [
            {
                name: null,
                index: 0,
                students: [...ModeratorStudentsData].sort((a, b) =>
                    (a.name || "").localeCompare(b.name || "")
                ),
            },
        ];

    return (
        <ContentView
            orientation="vertical"
            isPage={true}
            handleBack={goBack}
            title="Студенты"
            toolsBar={
                <>
                    <ButtonMicroPrefab variant="inverted" onClick={handleOpenFileDialog}>
                        ↓ Файл
                    </ButtonMicroPrefab>

                    {/* скрытый input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json"
                        style={{ display: "none" }}
                        onChange={handleFileSelected}
                    />
                </>
            }
        >
            <CardView orientation="vertical">
                {grouped.map((group) => (
                    <div key={group.index}>
                        {hasSubgroups && group.name && (
                            <MetaText className="sticky__scroll">{group.name}</MetaText>
                        )}

                        <Layout orientation="vertical" gap="8px">
                            {group.students.map((student) => (
                                <CardStandartPrefab
                                    key={student.student_uid}
                                    title={student.name || "Неизвестно"}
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

export default StudentsPage;
