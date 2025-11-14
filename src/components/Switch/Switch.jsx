import React from 'react';
import './Switch.scss';

const Switch = ({
	                checked,
	                onChange,
	                label,
	                className = '',
	                disabled = false,
	                size = 'medium',
	                variant = 'default',
	                labelPosition = 'right'
                }) => {
	const handleClick = () => {
		if (!disabled && onChange) {
			onChange(!checked);
		}
	};
	
	return (
		<div className={`switch ${className}`} onClick={handleClick}>
			{label && labelPosition === 'left' && (
				<span className="switch__label switch__label--left">{label}</span>
			)}
			
			<div className={`
        switch__track
        switch__track--${size}
        ${checked ? 'switch--on' : 'switch--off'}
        ${variant !== 'default' ? `switch--${variant}` : ''}
        ${disabled ? 'switch--disabled' : ''}
      `}>
				<div className="switch__slider" />
			</div>
			
			{label && labelPosition === 'right' && (
				<span className="switch__label switch__label--right">{label}</span>
			)}
		</div>
	);
};

export default Switch;