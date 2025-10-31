import "./actionButtonsList.scss"
import ActionButton from '../ActionButton/actionButton.jsx';

const ActionButtonsList = () => {
    const buttons = [
            {
                title: "Отмена", 
                icon:<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.707322 0.707031L8.70681 8.70673M8.70681 8.70673L16.707 0.707136M8.70681 8.70673L0.707031 16.707M8.70681 8.70673L16.7065 16.7061" stroke="#1C1C1C" stroke-width="2" />
            </svg>},
            {
                title: "Сохранить", 
                icon:<svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0.804688 8.89812L6.47135 16.5781L17.8047 0.578125" stroke="#1C1C1C" stroke-width="2" />
            </svg>}
    ];

    return (
        <div className="actionButtonsList">
            {buttons.map(button => (
                <ActionButton
                icon={button.icon}
                title={button.title}
                />
            ))}
        </div>
    );
}

export default ActionButtonsList;