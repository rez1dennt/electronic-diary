import "./cardView.scss";
import {
	createContext,
	useContext,
	useState,
	useEffect,
	cloneElement,
	Children,
	useMemo,
} from "react";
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
	toggle = false,
	className = "",
	...props
}) => {
	// --- 1. Собираем все children в массив
	const childrenArray = useMemo(() => Children.toArray(children), [children]);

	// --- 2. Определяем "активные по умолчанию"
	const defaultSelected = useMemo(() => {
		const activeIds = childrenArray
			.map((child, index) => {
				if (
					child &&
					typeof child === "object" &&
					"type" in child &&
					child.props?.active
				) {
					return child.props?.id || `card-${index}`;
				}
				return null;
			})
			.filter(Boolean);

		if (select === "single") {
			// Если single — оставляем только первый активный
			return activeIds.length > 0 ? [activeIds[0]] : [];
		}

		return activeIds; // multi — все активные
	}, [childrenArray, select]);

	// --- 3. Стейт выбранных
	const [selected, setSelected] = useState(defaultSelected);

	// --- 4. Сообщаем наружу о дефолтном выборе
	useEffect(() => {
		if (defaultSelected.length) {
			onSelectChange?.(defaultSelected);
		}
	}, [defaultSelected]);

	// --- 5. Клонируем карточки
	const childrenWithSelect = useMemo(() => {
		const validChildren = childrenArray.filter(
			(child) => child && typeof child === "object" && "type" in child
		);

		if (validChildren.length === 0) return null;

		return validChildren.map((child, index) => {
			const id = child.props?.id || `card-${index}`;
			const isActive = selected.includes(id);

			return cloneElement(child, {
				id,
				// Передаем active в зависимости от режима
				active: toggle ? false : isActive,
				// 👇 Передаем toggle=true только если есть select (любой)
				toggle: !!select, // будет true если select есть, false если нет
				onClick: (e) => {
					child.props?.onClick?.(e);

					if (select) {
						let newSelected = [];

						if (select === "multi") {
							newSelected = selected.includes(id)
								? selected.filter((el) => el !== id)
								: [...selected, id];
						} else if (select === "single") {
							if (toggle) {
								// Toggle режим: можно снять выделение
								if (selected.includes(id)) {
									newSelected = [];
								} else {
									newSelected = [id];
								}
							} else {
								// Стандартный режим: нельзя снять последнюю выбранную
								const isCurrentlySelected = selected.includes(id);
								if (isCurrentlySelected && selected.length === 1) {
									newSelected = selected;
								} else {
									newSelected = [id];
								}
							}
						}

						setSelected(newSelected);
						onSelectChange?.(newSelected);
					}
				},
				key: id,
			});
		});
	}, [childrenArray, selected, select, onSelectChange, toggle]);

	return (
		<CardViewContext.Provider value={{ orientation }}>
			<Layout
				className={`cardView cardView__${orientation} ${select ? "cardView__selectable" : ""} ${className}`.trim()}
				orientation={orientation}
				{...props}
			>
				{childrenWithSelect}
			</Layout>
		</CardViewContext.Provider>
	);
};
