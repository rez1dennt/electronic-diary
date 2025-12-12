import React, { createContext, useContext, useRef } from "react";


const ScrollContext = createContext(null);

export const ScrollProvider = ({ children }) => {
	const scrollPositions = useRef({}); // хранит scrollY для каждой страницы
	
	const saveScroll = (path, position) => {
		scrollPositions.current[path] = position;
	};
	
	const getScroll = (path) => scrollPositions.current[path] || 0;
	
	return (
		<ScrollContext.Provider value={{ saveScroll, getScroll }}>
			{children}
		</ScrollContext.Provider>
	);
};

export const useScroll = () => useContext(ScrollContext);
