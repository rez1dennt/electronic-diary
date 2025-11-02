import {useState} from "react";
import {CardBase, CardStandart} from "../../ui/card/card.jsx";
import "./cardWithDropdown.scss";

export const CardWithDropdown = ({
	                                 title,
	                                 children,
	                                 dropdownItems = [],
	                                 icon,
	                                 ...props
                                 }) => {
	const [isOpen, setIsOpen] = useState(false);
	
	return (
		<div className={`card-with-dropdown ${isOpen ? 'card-with-dropdown--expanded' : ''}`}>
			{/* Основная карточка */}
			<div
				className="card-with-dropdown__main"
				onClick={() => setIsOpen(!isOpen)}
			>
				<CardStandart
					title={title}
					additionalText={children}
					icon={icon}
					{...props}
				/>
			</div>
			
			{/* Dropdown меню, которое накладывается сверху на карточку */}
			{isOpen && (
				<>
					{/* Overlay для закрытия по клику вне карточки */}
					<div
						className="card-with-dropdown__overlay"
						onClick={() => setIsOpen(false)}
					/>
					
					{/* Dropdown поверх карточки */}
					<div className="card-with-dropdown__menu-wrapper">
						<div className="card-with-dropdown__menu">
							{dropdownItems.map((item, index) => (
								<button
									key={index}
									className="card-with-dropdown__item"
									onClick={(e) => {
										e.stopPropagation();
										item.onClick();
										setIsOpen(false);
									}}
								>
									{item.icon && <span className="card-with-dropdown__item-icon">{item.icon}</span>}
									{item.label}
								</button>
							))}
						</div>
					</div>
				</>
			)}
		</div>
	);
};