import "./cardView.scss";
import { createContext, useContext } from 'react';
import { Layout } from "../layout/layout";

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
    children,
    className = "",
    ...props
}) => {
    return (
        <CardViewContext.Provider value={{orientation}}>
            <Layout className={`cardView cardView__${orientation} ${className}`} orientation={orientation} {...props}>
                {children}
            </Layout>
        </CardViewContext.Provider>
    )
}
