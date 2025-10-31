import "./cardAbsenceOnlyText.scss"

const CardAbsenceOnlyText = ({title}) => {
    return (
        <div className="cardAbsence">
            <div className="cardAbsence__title">{title}</div>
            <div className="cardAbsence__additional__text">По справке</div>
        </div>
    )
}

export default CardAbsenceOnlyText