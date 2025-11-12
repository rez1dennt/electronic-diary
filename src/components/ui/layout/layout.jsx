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