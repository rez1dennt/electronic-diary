import "./actionButton.scss"

const ActionButton = ({icon, title}) => {
    return (
        <button className="actionButton">
            {icon}
            {title}
        </button>
    )
}

export default ActionButton