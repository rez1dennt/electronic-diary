import "./layout.scss";
import UIComponent from "../UIComponent/UIComponent";

export const Layout = ({
    orientation = "horizontal",
    children,
    space_between = false,

    className = "",
    ...props
}) => {
    return (
        <UIComponent 
            className={`layout layout__${orientation} ${space_between ? 'layout__space-between' : ''} ${className}`}
            {...props}
        >
            {children}
        </UIComponent>
    )
}