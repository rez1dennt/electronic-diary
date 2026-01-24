import { CardViewContext } from "../../../context/CardViewContext";
import { Layout } from "../layout/layout";
import React, { useCallback, useMemo, useState, useEffect } from "react";

import "./cardView.scss"

export const CardView = React.memo(({
    orientation = "horizontal",
    select = null,             // "single" | "multi" | null
    toggle = false,            // toggle mode
    shake = false,
    selected: selectedProp = [],
    onSelectChange,
    children,
    className = "",
    ...props
}) => {
    const [selected, setSelected] = useState(selectedProp);

    // Синхронизация с пропсом
    useEffect(() => {
        setSelected(selectedProp);
    }, [selectedProp]);

    // Проверка, активна ли карточка
    const isCardSelected = useCallback(
        (id) => selected.includes(id),
        [selected]
    );

    // Логика клика по карточке
    const onCardClick = useCallback((id) => {
        if (!select) return;

        const isSelected = selected.includes(id);
        let newSelection = [];

        if (select === "single") {
            if (toggle) {
                // toggle = true → всегда оставляем хотя бы одну карточку выбранной
                if (selected.length === 1 && isSelected) {
                    newSelection = selected; // не снимаем
                } else {
                    newSelection = [id];
                }
            } else {
                newSelection = isSelected ? [] : [id];
            }
        } else if (select === "multi") {
            newSelection = isSelected
                ? selected.filter(x => x !== id)
                : [...selected, id];
        }

        setSelected(newSelection);
        onSelectChange?.(newSelection);
    }, [select, selected, toggle, onSelectChange]);

    const contextValue = useMemo(() => ({
        orientation,
        selectMode: select,
        toggle,
        shake,
        selected,
        isCardSelected,
        onCardClick
    }), [orientation, select, toggle, shake, selected, isCardSelected, onCardClick]);

    const viewClasses = [
        "new-cardView",
        `new-cardView__${orientation}`,
        select && "new-cardView__selectable",
        toggle && "new-cardView__toggle",
        shake && "new-cardView__shake",
        className
    ].filter(Boolean).join(" ");

    return (
        <CardViewContext.Provider value={contextValue}>
            <Layout className={viewClasses} orientation={orientation} {...props}>
                {children}
            </Layout>
        </CardViewContext.Provider>
    );
});
