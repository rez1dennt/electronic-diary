import "./layout.scss";
import UIComponent from "../UIComponent/UIComponent";
import { useRef } from "react";
import React from "react";

export const Layout = React.memo(({
                                    orientation = "horizontal",
                                    children,
                                    space_between = false,
                                    scroll = false,
                                    className = "",
                                    ...props
                                  }) => {
  const layoutRef = useRef(null);
  
  // ⚠️ Фильтруем кастомные пропы, которые не должны идти в DOM
  const filteredProps = { ...props };
  delete filteredProps.active;
  delete filteredProps.toggle;
  
  return (
    <UIComponent
      ref={layoutRef}
      className={`layout layout__${orientation} ${space_between ? 'layout__space-between' : ''} ${className}`}
      data-scroll={scroll}
      {...filteredProps}
    >
      {children}
    </UIComponent>
  );
});

Layout.displayName = 'Layout';