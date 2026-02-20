import "./ContextMenu.scss";
import React, { useEffect, useRef, useState, useLayoutEffect } from "react";
import ReactDOM from "react-dom";
import { Layout } from "../layout/layout.jsx";
import { Text } from "../text/text.jsx";
import { ChevronDownIcon } from "../icons/icons.jsx";
import { Divider } from "../Divider/Divider.jsx";

export const ContextMenu = React.memo(({
  items = [],
  onClose,
  isSubmenu = false,
  x = 0,
  y = 0,
  parentRef,
}) => {
  const ref = useRef(null);

  const [position, setPosition] = useState(null); // ❗ null = ещё не вычислено
  const [submenu, setSubmenu] = useState(null);

  // ===============================
  // 📍 Вычисляем позицию ДО показа
  // ===============================
  useLayoutEffect(() => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const margin = 8;

    let posX = x;
    let posY = y;

    if (posX + rect.width > window.innerWidth - margin) {
      posX = window.innerWidth - rect.width - margin;
    }

    if (posY + rect.height > window.innerHeight - margin) {
      posY = window.innerHeight - rect.height - margin;
    }

    setPosition({
      x: Math.max(margin, posX),
      y: Math.max(margin, posY),
    });
  }, [x, y]);

  // ===============================
  // ❌ Закрытие
  // ===============================
  useEffect(() => {
    if (isSubmenu) return;

    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose?.();
      }
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [onClose, isSubmenu]);

  // ===============================
  // 🎯 Рендер элементов
  // ===============================
  const renderItem = (item, i) => {
    if (item.type === "divider") {
      return <Divider key={`divider-${i}`} />;
    }

    return (
      <Layout
        key={i}
        className={`contextMenu__item ${item.color ? `color-${item.color}` : ""}`}
        space_between
        onMouseEnter={() => item.children && setSubmenu({ items: item.children })}
        onMouseLeave={() => !item.children && setSubmenu(null)}
        onClick={(e) => {
          e.stopPropagation();
          if (item.disabled) return;
          item.onClick?.();
          if (!item.children) onClose?.();
        }}
      >
        <Layout className="contextMenu__item_label" gap="12px">
          {item.icon && <span className="contextMenu__item_icon">{item.icon}</span>}
          <Text size="nano">{item.label}</Text>
        </Layout>

        {item.children && <ChevronDownIcon size="small" />}
      </Layout>
    );
  };

  // ❗ Рендерим невидимый измеритель пока позиция не готова
  const measuringMenu = (
    <Layout
      ref={ref}
      orientation="vertical"
      className="contextMenu"
      style={{
        position: "fixed",
        left: x,
        top: y,
        visibility: "hidden",
        pointerEvents: "none",
      }}
    >
      {items.map(renderItem)}
    </Layout>
  );

  const finalMenu =
    position && (
      <Layout
        ref={ref}
        orientation="vertical"
        className={`contextMenu ${isSubmenu ? "contextMenu__submenu" : ""}`}
        style={{
          position: "fixed",
          left: position.x,
          top: position.y,
          zIndex: 999999,
        }}
      >
        {items.map(renderItem)}

        {submenu && (
          <ContextMenu
            items={submenu.items}
            isSubmenu
            parentRef={ref}
            x={position.x + ref.current?.offsetWidth}
            y={position.y}
          />
        )}
      </Layout>
    );

  const menu = position ? finalMenu : measuringMenu;

  return isSubmenu ? menu : ReactDOM.createPortal(menu, document.body);
});

ContextMenu.displayName = "ContextMenu";
export default ContextMenu;
