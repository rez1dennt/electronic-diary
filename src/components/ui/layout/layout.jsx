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
	return (
		<UIComponent
			className={`layout layout__${orientation} ${space_between ? 'layout__space-between' : ''} ${className}`}
			data-scroll={scroll}
			{...props}
		>
			{children}
		</UIComponent>
	)
}