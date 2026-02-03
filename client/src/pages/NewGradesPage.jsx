
import { useState } from "react";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { useMedia } from "../hook/useMedia.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { SectionInputCountPrefab } from "../components/ui/Prefabs/prefab.section.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { CardTallPrefab, CardStandartPrefab } from "../components/ui/Prefabs/prefab.cards.jsx";
import {Divider} from "../components/ui/Divider/Divider.jsx"
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { Dots, Pages, usePagedView } from "../components/ui/PageView/PageView.jsx";
import { useStickyGroups } from "../hook/useStickyGroups.jsx";

import { GradesKeyboard } from "../components/GradesPage/Keyboard/Keyboard.jsx";

import { ButtonStandartPrefab } from "../components/ui/Prefabs/prefab.buttons.jsx";
import { useNavigate } from "react-router-dom";

import "./PagesStyles.scss"
import { InputSuggestionsProvider } from "../context/InputSuggestionsContext.jsx";


const NewGradesPage = () => {
    const isMobile = useMedia('(max-width: 768px)');
    const [valueDiscipline, setValueDiscipline] = useState("");
    const [valueDate, setValueDate] = useState("");
    const [valueLesson, setValueLesson] = useState("");
    const [valueStudent, setValueStudent] = useState("");
    const pagedView = usePagedView(2);

    const navigate = useNavigate();
    
    const goBack = () => navigate(-1);

    useStickyGroups(".layout__sticky", isMobile);

	return (
		<>
        <InputSuggestionsProvider>
			<ContentView orientation="vertical" isPage={true} 
            handleBack={goBack}
            title="Отметки"
            >
                {isMobile && 
                <>
                    <Pages pagedView={pagedView}>
                        <Layout orientation="vertical" space_between={true}>
                            <CardView scroll={true} as="section">
                                <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301"></CardTallPrefab>
                                <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301"></CardTallPrefab>
                                <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301"></CardTallPrefab>
                            </CardView>

                            <Layout orientation="vertical" className="no-content-view floatBottom" as="section" gap="20px">
                                <SectionInputCountPrefab 
                                    id="discipline"
                                    placeholder="Дисциплина"
                                    suggestions={["hello", "hi"]} 
                                    value={valueDiscipline}
                                    onChange={(e) => setValueDiscipline(e.target.value)}/>
                                
                                <SectionInputCountPrefab 
                                    id="date"
                                    placeholder="день.месяц.год"
                                    suggestions={["hello", "hi"]} 
                                    value={valueDate}
                                    onChange={(e) => setValueDate(e.target.value)}/>

                                <SectionInputCountPrefab 
                                    id="lesson"
                                    placeholder="Лекция"
                                    suggestions={["hello", "hi"]} 
                                    value={valueLesson}
                                    onChange={(e) => setValueLesson(e.target.value)}/>
                            </Layout>
                        </Layout>

                        <Layout orientation="vertical" space_between={true}>
                            <CardView scroll={true} as="section" className="layout__sticky">
                                
                                <MetaText className="sticky__scroll">1 п/г</MetaText>

                                <Layout>
                                    <CardStandartPrefab title="Айсин Рамиль" tip="Болеет" color="blue"></CardStandartPrefab>
                                    <CardStandartPrefab title="Айсин Рамиль"></CardStandartPrefab>
                                    <CardStandartPrefab title="Айсин Рамиль"></CardStandartPrefab>
                                </Layout>

                                <MetaText className="sticky__scroll">2 п/г</MetaText>

                                <Layout>
                                    <CardStandartPrefab title="Айсин Рамиль"></CardStandartPrefab>
                                    <CardStandartPrefab title="Айсин Рамиль"></CardStandartPrefab>
                                </Layout>
                            </CardView>

                            <Layout orientation="vertical" className="no-content-view floatBottom" as="section" gap="20px">
                                <SectionInputCountPrefab 
                                    id="student"
                                    placeholder="поиск студента"
                                    suggestions={["hello", "hi"]} 
                                    value={valueStudent}
                                    onChange={(e) => setValueStudent(e.target.value)}/>

                                <GradesKeyboard></GradesKeyboard>
                            </Layout>
                        </Layout>
                    </Pages>

                    <Dots pagedView={pagedView}></Dots>
                    
                </>}
                {!isMobile && 
                <>
                    <Layout orientation="vertical" className="no-content-view" as="section" gap="20px">
                        <SectionInputCountPrefab 
                            id="discipline"
                            placeholder="Дисциплина"
                            suggestions={["hello", "hi"]} 
                            value={valueDiscipline}
                            onChange={(e) => setValueDiscipline(e.target.value)}/>
                        
                        <SectionInputCountPrefab 
                            id="date"
                            placeholder="день.месяц.год"
                            suggestions={["hello", "hi"]} 
                            value={valueDate}
                            onChange={(e) => setValueDate(e.target.value)}/>

                        <SectionInputCountPrefab 
                            id="lesson"
                            placeholder="Лекция"
                            suggestions={["hello", "hi"]} 
                            value={valueLesson}
                            onChange={(e) => setValueLesson(e.target.value)}/>

                        <CardView>
                            <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301"></CardTallPrefab>
                            <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301"></CardTallPrefab>
                            <CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301"></CardTallPrefab>
                        </CardView>
                    </Layout>

                    <Divider/>

                    <Layout orientation="vertical" className="no-content-view prefab__section_count" as="section">


                        <CardView orientation="vertical">

                            <MetaText className="sticky__scroll">1 п/г</MetaText>

                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Айсин Рамиль" tip="Болеет" color="blue"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            
                            <MetaText className="sticky__scroll">2 п/г</MetaText>

                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                            <CardStandartPrefab className="prefab__card_horizontal prefab__card_capsule" title="Архипова Полина"></CardStandartPrefab>
                        </CardView>
                    </Layout>
                        
                </>}
			</ContentView>
		</InputSuggestionsProvider>
		</>
	);
};

export default NewGradesPage;
