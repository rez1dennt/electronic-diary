import "./layout.scss";

export const Layout = ({
    orientation = "horizontal",
    gap,
    children,
    space_between = false
}) => {
    return (
        <div 
            className={`layout layout__${orientation} ${space_between ? 'layout__space-between' : ''}`}
            style={{ gap: gap }}
        >
            {children}
        </div>
    )
}