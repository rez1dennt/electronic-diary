import "./mainWindow.scss"
import ActionButtonsList from "../actionButtonsList/actionButtonsList";
import CardAbsenceList from "../cardAbsenceList/cardAbsencelist";

const ModalWindowAdsence = ({isActive}) => {
    if (!isActive) return null;
    return (
        <>
            <div className="modalBackground">
            </div>

            <div className="mainWindow" >
                <ActionButtonsList/>
                <CardAbsenceList/>
            </div>
        </>
    )
}

export default ModalWindowAdsence