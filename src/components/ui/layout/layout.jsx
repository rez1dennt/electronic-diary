import "./layout.scss";
import UIComponent from "../UIComponent/UIComponent";

export const Layout = ({
    orientation = "horizontal",
    children,
    space_between = false,
    scroll = false,
    className = "",
    ...props
}) => {

    // Обработчик для горизонтального скролла мышью
    const handleWheel = (e) => {
        if (orientation === "horizontal" && scroll) {
            e.preventDefault(); // предотвращаем вертикальный скролл страницы
            e.currentTarget.scrollLeft += e.deltaY; // вертикальный deltaY → горизонтальный scrollLeft
        }
    };

    return (
        <UIComponent
            className={`layout layout__${orientation} ${space_between ? 'layout__space-between' : ''} ${className}`}
            data-scroll={scroll}
            onWheel={handleWheel}
            {...props}
        >
            {children}
        </UIComponent>
    );
};
