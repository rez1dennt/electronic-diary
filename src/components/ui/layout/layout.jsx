import "./layout.scss";
import UIComponent from "../UIComponent/UIComponent";
import { useRef, useEffect } from "react";

export const Layout = ({
    orientation = "horizontal",
    children,
    space_between = false,
    scroll = false,
    className = "",
    ...props
}) => {
    const layoutRef = useRef(null);

    // // Хук для горизонтального скролла колесиком мыши
    // useEffect(() => {
    //     if (!scroll || orientation !== "horizontal") return;

    //     const element = layoutRef.current;
    //     if (!element) return;

    //     const handleWheel = (e) => {
    //         if (e.deltaY !== 0) {
    //             e.preventDefault();
    //             element.scrollLeft += e.deltaY;
    //         }
    //     };

    //     element.addEventListener('wheel', handleWheel, { passive: false });
        
    //     return () => {
    //         element.removeEventListener('wheel', handleWheel);
    //     };
    // }, [scroll, orientation]);

    return (
        <UIComponent
            ref={layoutRef}
            className={`layout layout__${orientation} ${space_between ? 'layout__space-between' : ''} ${className}`}
            data-scroll={scroll}
            {...props}
        >
            {children}
        </UIComponent>
    );
};