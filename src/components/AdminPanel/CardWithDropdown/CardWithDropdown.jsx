import { useState } from "react";
import { CardBase } from "../../ui/card/card.jsx";
import "./cardWithDropdown.scss";

export const CardWithDropdown = ({
	                                 title,
	                                 children,
	                                 dropdownItems = [],
	                                 icon,
	                                 studentData = {},
	                                 dimmed = false, // ← новый пропс для затемнения
	                                 disabled = false, // ← новый пропс для отключения кликов
	                                 ...props
                                 }) => {
	const [isOpen, setIsOpen] = useState(false);
	
	const handleCardClick = () => {
		if (!disabled) { // ← проверяем не отключена ли карточка
			setIsOpen(!isOpen);
		}
	};
	
	const handleCloseDropdown = () => {
		setIsOpen(false);
	};
	
	const handleMenuItemClick = (item, e) => {
		e.stopPropagation();
		if (!disabled) { // ← проверяем не отключена ли карточка
			item.onClick(studentData);
			setIsOpen(false);
		}
	};
	
	return (
		<div className={`card-with-dropdown ${isOpen ? 'card-with-dropdown--expanded' : ''} ${dimmed ? 'card-with-dropdown--dimmed' : ''}`}>
			{/* Основная карточка */}
			<div
				className="card-with-dropdown__main"
				onClick={handleCardClick}
			>
				<CardBase
					title={title}
					children={children}
					icon={icon}
					{...props}
				/>
			</div>
			
			{/* Dropdown меню - показываем только если не отключено */}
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