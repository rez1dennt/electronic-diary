import "./cardAbsenceList.scss"
import CardAbsenceOnlyText from "../cardAbsenceOnlyText/cardAbsenceOnlyText"
import CardAbsenceOnlyIcon from "../cardAbsenceOnlyIcon/cardAbsenceOnlyIcon"


const CardAbsenceList = () => {
    const IconInformation = <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M8.5 0C13.1944 0 17 3.80558 17 8.5C17 13.1944 13.1944 17 8.5 17C3.80558 17 0 13.1944 0 8.5C0 3.80558 3.80558 0 8.5 0ZM5.70801 7.46582H7.73828V11.9307H5.70801V13.1484H7.73828V13.1494H9.36133V13.1484H11.3916V11.9307H9.36133V6.24805H5.70801V7.46582ZM8.5498 3C7.87723 3 7.33208 3.54521 7.33203 4.21777C7.33203 4.89038 7.8772 5.43555 8.5498 5.43555C9.22235 5.43548 9.76758 4.89033 9.76758 4.21777C9.76753 3.54525 9.22232 3.00007 8.5498 3Z" fill="#000000"/>
</svg>

    return (
        <div className="cardAbsenceList">
            <CardAbsenceOnlyText title="Болеет"/>
            <CardAbsenceOnlyIcon icon={IconInformation}></CardAbsenceOnlyIcon>
        </div>
    )
}

export default CardAbsenceList