import "./text.scss";
import UIComponent from "../UIComponent/UIComponent";

// code

/*
variant => 
    caption -> 14px
    body -> 16px
    title -> 20px
    header -> 25px
    display -> 30px

as => 
    p
    h1
    h2
    h3
    ...
*/

export const Text = ({
    children,
    variant = "body", // "caption" | "body" | "title" | "header" | "display"
    color = "inherit",
    opacity = 1,
    as, // опциональное переопределение тега
    className = "",
    ...props
}) => {
    const tagMap = {
        caption: "span",
        body: "p",
        title: "h3",
        header: "h2",
        display: "h1"
    };

    const Component = as || tagMap[variant];

    return (
        <UIComponent
            as = {Component}
            className={`text text__${variant} ${className}`}
            style={{ color, opacity }}
            {...props}
        >
            {children}
        </UIComponent>
    );
};