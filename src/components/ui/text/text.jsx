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

underlineVariant =>
    dotted
    default
*/

export const Text = ({
    children,
    variant = "body", // "caption" | "body" | "title" | "header" | "display"
    color = "inherit",
    opacity = 1,
    dimmed = false,
    mix = false,
    underlineVariant,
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

    // Функция для обработки текста с переносами строк
    const renderContent = () => {
        if (variant === 'display' || variant === 'header') {
            // Для заголовков используем блоки вместо <br>
            if (typeof children === 'string' && children.includes('\n')) {
                return children.split('\n').map((line, index) => (
                    <div key={index} className="heading-line">
                        {line}
                    </div>
                ));
            }
        } else {
            // Для обычного текста используем <br>
            if (typeof children === 'string' && children.includes('\n')) {
                return children.split('\n').map((line, index, array) => (
                    <span key={index}>
                        {line}
                        {index < array.length - 1 && <br />}
                    </span>
                ));
            }
        }
        return children;
    };

    return (
        <UIComponent
            as={Component}
            className={`text text__${variant} ${underlineVariant ? `text__underline__${underlineVariant}` : ""} ${dimmed ? `text__dimmed` : ""} ${mix ? `text__mix` : ""} ${className}`}
            style={{ color, opacity }}
            {...props}
        >
            {renderContent()}
        </UIComponent>
    );
};