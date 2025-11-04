import {useState} from "react";
import {CardStandart} from "../../ui/card/card.jsx";
import "./cardWithDropdown.scss";

export const CardWithDropdown = ({
	                                 title,
	                                 additionalText,
	                                 dropdownItems = [],
	                                 icon,
	                                 studentData = {},
	                                 dimmed = false,
	                                 disabled = false,
	                                 active = false,
	                                 onClick,
	                                 id,
	                                 ...props
                                 }) => {
	const [isOpen, setIsOpen] = useState(false);
	
	const handleCardClick = (e) => {
		onClick?.(e);
		
		if (!disabled) {
			setIsOpen(!isOpen);
		}
	};
	
	const handleCloseDropdown = () => {
		setIsOpen(false);
	};
	
	const handleMenuItemClick = (item, e) => {
		e.stopPropagation();
		if (!disabled) {
			item.onClick?.(studentData);
			setIsOpen(false);
		}
	};
	
	return (
		<div
			className={`card-with-dropdown ${isOpen ? 'card-with-dropdown--expanded' : ''} ${dimmed ? 'card-with-dropdown--dimmed' : ''} ${active ? 'card-with-dropdown--active' : ''}`}
			id={id}
		>
			<div
				className="card-with-dropdown__main"
				onClick={handleCardClick}
			>
				<CardStandart
					title={title}
					additionalText={additionalText}
					element={icon}
					dimmed={dimmed}
					active={active}
					{...props}
				/>
			</div>
			
			{isOpen && !disabled && (
				<>
					<div
						className="card-with-dropdown__overlay"
						onClick={handleCloseDropdown}
					/>
					
					<div className="card-with-dropdown__menu-wrapper">
						<div className="card-with-dropdown__menu">
							{dropdownItems.map((item, index) => {
								const isLast = index === dropdownItems.length - 1;
								const isDelete = item.label === "Удалить";
								
								return (
									<button
										key={index}
										className={`card-with-dropdown__item ${
											(isLast && isDelete) ? 'card-with-dropdown__item--delete' : ''
										}`}
										onClick={(e) => handleMenuItemClick(item, e)}
									>
										{item.icon && (
											<span className="card-with-dropdown__item-icon">
                                                {item.icon}
                                            </span>
										)}
										{item.label}
									</button>
								);
							})}
						</div>
					</div>
				</>
			)}
		</div>
	);
};