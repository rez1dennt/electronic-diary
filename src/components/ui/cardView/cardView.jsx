import "./cardView.scss";
import { createContext, useContext } from 'react';

// Создаем контекст для ориентации
export const CardViewContext = createContext();

// Хук для использования ориентации в Card
export const useCardView = () => {
    const context = useContext(CardViewContext);
    return context || {}; // возвращаем пустой объект если контекста нет
};

// code
export const CardView = ({
    orientation = "horizontal",
    children
}) => {
    return (
        <CardViewContext.Provider value={{orientation}}>
            <div className={`cardView cardView__${orientation}`}>
                {children}
            </div>
        </CardViewContext.Provider>
    )
}
