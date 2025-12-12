import React from 'react';
import './Switch.scss';

const Switch = ({ checked, onChange, label, className = '' }) => {
	return (
		<div className={`switch ${className} ${checked ? 'switch--on' : 'switch--off'}`} onClick={onChange}>
			{label && <span className="switch__label">{label}</span>}
			<div className="switch__slider" />
		</div>
	);
};

export default Switch;