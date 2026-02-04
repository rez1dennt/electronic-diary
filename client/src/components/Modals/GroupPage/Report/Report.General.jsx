import { useModalActions } from '../../../../context/modalContext';
import { useModalData } from '../../../../hook/useModalData';
import { Layout } from '../../../ui/layout/layout.jsx';
import { Text } from '../../../ui/text/text.jsx';
import { CardStandartPrefab } from '../../../ui/Prefabs/prefab.cards.jsx';
import { CardView } from '../../../ui/cardView/cardView.jsx';
import { ButtonStandartPrefab } from '../../../ui/Prefabs/prefab.buttons.jsx';
import { SuggestionInputHeaderPrefab } from '../../../ui/Prefabs/prefab.input.jsx';
import { InputSuggestionsProvider } from '../../../../context/InputSuggestionsContext.jsx';


const CreateReport = ({ data, close, step, maxSteps }) => {
    const { nextStep, backStep } = useModalActions(); // вперед/назад
    const { getField, setField } = useModalData(); // работа с данными контекста

    // контент
    const render = () => {
        switch (step) {
            case 0: // первая страница
                return (
                    
                    <Layout orientation="vertical" space_between={true} className="no-content-view" gap="100px">
                        {/* {data} */}
                        <Layout orientation="vertical" gap="10px" className="no-content-view">
                            <CardView scroll="true">
                                <CardStandartPrefab size="wide" title="Отметки" tip="Успеваемость группы в одном файле" 
                                isActive={getField("tab") == "grades"} 
                                onClick={() => setField("tab", "grades")}/>
                                <CardStandartPrefab size="wide" title="Посещаемость" tip="Успеваемость группы в одном файле" 
                                isActive={getField("tab") == "attidence"} 
                                onClick={() => setField("tab", "attidence")}/>
                            </CardView>
                            
                        </Layout>

                        <Layout orientation="vertical" gap="40px">
                            <Layout orientation="vertical" gap="20px">
                                <SuggestionInputHeaderPrefab id="group" placeholder="вся группа"/>
                                <SuggestionInputHeaderPrefab id="date" placeholder="за декабрь" />
                                <SuggestionInputHeaderPrefab id="file" placeholder="PDF"/>
                            </Layout>

                            <ButtonStandartPrefab title="Создать" onClick={nextStep}/>
                        </Layout>
                    </Layout>
                );

            case 1: // вторая страница
                return (
                    <Layout orientation="vertical" gap="40px">
                        <Layout orientation="vertical" gap="10px">
                            <Text weight="semibold" size="header-card">Отчет готов</Text>
                            <Text weight="medium" size="default" dimmed={true}>Можете сохранить, либо поделиться с другими</Text>
                        </Layout>

                        <ButtonStandartPrefab title="Поделиться"/>
                    </Layout>
                );
            default: // пусто
                return null
        }
    }

    return (
        <InputSuggestionsProvider>
            {render()}
        </InputSuggestionsProvider>
    )
};

// Устанавливаем количество шагов
CreateReport.maxSteps = 2;

export default CreateReport;