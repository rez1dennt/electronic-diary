import "./cardAbsenceOnlyIcon.scss"

const CardAbsenceOnlyIcon = ({icon}) => {
    return (
        <div className="cardAbsence">
            <div className="cardAbsence__title">По документу</div>
            {icon}
        </div>
    )
}

export default CardAbsenceOnlyIcon