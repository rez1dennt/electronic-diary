import { useState, useCallback } from 'react';

export const HookSwitch = (initialState = false) => {
	const [checked, setChecked] = useState(initialState);
	
	const toggle = useCallback(() => {
		setChecked(prev => !prev);
	}, []);
	
	const setSwitch = useCallback((value) => {
		setChecked(value);
	}, []);
	
	return {
		checked,
		toggle,
		setSwitch,
		onChange: setSwitch
	};
};