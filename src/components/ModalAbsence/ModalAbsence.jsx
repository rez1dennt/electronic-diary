import "./ModalAbsence.scss";
import { Modal } from "../ui/ModalView/ModalView";
import { Layout } from "../ui/layout/layout";
import { Button } from "../ui/button/button";
import { CardStandart } from "../ui/card/card";
import { CardView } from "../ui/cardView/cardView";
import { Text } from "../ui/text/text";
import { CrossIcon, CheckIcon, InfoCircleIcon } from "../ui/icons/icons";

import { InputSuggestionsProvider } from "../ui/InputConnected/InputConnectedContext";
import { ConnectableInput } from "../ui/InputConnected/InputConnected";
import { SuggestionsContainer } from "../ui/InputConnected/SuggestionsContainer";

import { useState } from "react";

const ModalAbsence = ({
    className="",
    onClose,
    ...props
}) => {

    const handleCancel = () => {
        onClose?.();
    };

    const [selectedCards, setSelectedCards] = useState([]);

    return (
        <Modal className={`modalAbsence ${className}`} space_between={true} {...props}>
            <Layout orientation="vertical" gap="40px">
                <Layout space_between={true}>
                    <Button onClick={handleCancel} borderRadiusVariant="capsule" variant="border" icon={<CrossIcon></CrossIcon>}>
                        Отмена
                    </Button>

                    <Button borderRadiusVariant="capsule" variant="border" icon={<CheckIcon></CheckIcon>}>
                        Сохранить
                    </Button>
                </Layout>

                <CardView className="modalAbsence__pageCards" select="single" onSelectChange={(selected) => {setSelectedCards(selected)}}>
                    <CardStandart title="Болеет" additionalText="По справке" size="wide" dimmedAdditionalText={true} active={true}></CardStandart>
                    <CardStandart title="По документу" size="wide" element={<InfoCircleIcon></InfoCircleIcon>}></CardStandart>
                </CardView>
            </Layout>
        
            <Layout orientation="vertical" gap="10px">
                <InputSuggestionsProvider>
                    <Layout orientation="vertical" gap="10px">
                            <Layout gap="10px">
                                <Text variant="display">с</Text>
                                <ConnectableInput variant="display" placeholder="Сегодня" id="date1"
                                suggestions={[]}></ConnectableInput>
                            </Layout>

                            <SuggestionsContainer activeId="date1"></SuggestionsContainer>
                    </Layout>

                    {selectedCards.includes("card-1") && (
                    <Layout orientation="vertical" gap="10px">
                            <Layout gap="10px">
                                <Text variant="display">до</Text>
                                <ConnectableInput variant="display" placeholder="день.месяц.год" id="date2"
                                suggestions={['apple', 'banana']}></ConnectableInput>
                            </Layout>

                            <SuggestionsContainer activeId="date2"></SuggestionsContainer>
                        
                    </Layout>)}
                </InputSuggestionsProvider>
            </Layout>
        </Modal>
    )
}

export default ModalAbsence;