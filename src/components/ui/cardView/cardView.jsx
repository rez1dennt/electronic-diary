import "./cardView.scss";
import { createContext, useContext, useState, useEffect, cloneElement, Children } from "react";
import { Layout } from "../layout/layout";

export const CardViewContext = createContext();

export const useCardView = () => {
	const context = useContext(CardViewContext);
	return context || {};
};

export const CardView = ({
	                         orientation = "horizontal",
	                         select,
	                         onSelectChange,
	                         children,
	                         className = "",
	                         ...props
                         }) => {
	const [selected, setSelected] = useState([]);
	
	const childrenWithSelect = (() => {
		try {
			const childrenArray = Children.toArray(children);
			
			const validChildren = childrenArray.filter(child =>
				child && typeof child === 'object' && 'type' in child
			);
			
			if (validChildren.length === 0) return null;
			
			return validChildren.map((child, index) => {
				const id = child.props?.id || `card-${index}`;
				const isActive = selected.includes(id);
				
				return cloneElement(child, {
					id,
					active: isActive,
					onClick: (e) => {
						child.props?.onClick?.(e);
						
						if (select) {
							let newSelected = [];
							if (select === "multi") {
								newSelected = selected.includes(id)
									? selected.filter((el) => el !== id)
									: [...selected, id];
							} else if (select === "single") {
								newSelected = selected.includes(id) ? [] : [id];
							}
							setSelected(newSelected);
							onSelectChange?.(newSelected);
						}
					},
					key: id
				});
			});
		} catch (error) {
			return null;
		}
	})();
	
	return (
		<CardViewContext.Provider value={{ orientation }}>
			<Layout
				className={`cardView cardView__${orientation} ${className}`.trim()}
				orientation={orientation}
				{...props}
			>
				{childrenWithSelect}
			</Layout>
		</CardViewContext.Provider>
	);
};