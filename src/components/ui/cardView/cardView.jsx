import "./cardView.scss";
import { createContext, useContext, useState, useEffect, cloneElement } from "react";
import { Layout } from "../layout/layout";

export const CardViewContext = createContext();

export const useCardView = () => {
    const context = useContext(CardViewContext);
    return context || {};
};

export const CardView = ({
    orientation = "horizontal",
    select, // "single" | "multi" | undefined
    onSelectChange, // callback(selectedIds)
    children,
    className = "",
    ...props
}) => {
    const [selected, setSelected] = useState([]);

    // ⬇️ Берем активные карточки только как начальные
    useEffect(() => {
        if (Array.isArray(children)) {
            const initiallySelected = children
                .filter((child) => child?.props?.active)
                .map((child, index) => child.props.id || `card-${index}`);
            if (initiallySelected.length > 0) {
                setSelected(initiallySelected);
                if (onSelectChange) onSelectChange(initiallySelected);
            }
        } else if (children?.props?.active) {
            const id = children.props.id || "card-0";
            setSelected([id]);
            if (onSelectChange) onSelectChange([id]);
        }
    }, []); // один раз при монтировании

    const handleSelect = (id) => {
        let newSelected = [];

        if (select === "multi") {
            if (selected.includes(id)) {
                newSelected = selected.filter((el) => el !== id);
            } else {
                newSelected = [...selected, id];
            }
        } else if (select === "single") {
            if (selected.includes(id)) {
                // 🟢 Если это единственная выбранная карточка — не снимаем её
                if (selected.length === 1) {
                    newSelected = selected; // оставляем как есть
                } else {
                    newSelected = []; // если выбрано несколько (не должно быть), можно очистить
                }
            } else {
                newSelected = [id]; // выбираем новую карточку
            }
        }

        setSelected(newSelected);
        if (onSelectChange) onSelectChange(newSelected);
    };


    const childrenWithSelect = Array.isArray(children)
        ? children.map((child, index) => {
            if (!child) return null;
            const id = child.props.id || `card-${index}`;
            const isActive = selected.includes(id); // ✅ теперь только состояние selected
            return cloneElement(child, {
                id,
                active: isActive,
                onClick: (e) => {
                    if (child.props.onClick) child.props.onClick(e);
                    if (select) handleSelect(id);
                },
            });
        })
        : (() => {
            if (!children) return null;
            const id = children.props.id || "card-0";
            const isActive = selected.includes(id);
            return cloneElement(children, {
                id,
                active: isActive,
                onClick: (e) => {
                    if (children.props.onClick) children.props.onClick(e);
                    if (select) handleSelect(id);
                },
            });
        })();

    return (
        <CardViewContext.Provider value={{ orientation }}>
            <Layout
                className={`cardView cardView__${orientation} ${className}`}
                orientation={orientation}
                {...props}
            >
                {childrenWithSelect}
            </Layout>
        </CardViewContext.Provider>
    );
};
