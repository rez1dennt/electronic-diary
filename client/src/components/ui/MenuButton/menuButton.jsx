import "./menuButton.scss";
// import { Button } from "../button/button";
import React, { Children, cloneElement, useMemo, useCallback } from 'react';
import { ButtonNanoPrefab } from "../Prefabs/prefab.buttons";

export const MenuContainer = React.memo(({ children, className = "" }) => {
  return (
    <div className={`menuContainer ${className}`.trim()}>
      {children}
    </div>
  );
});


MenuContainer.displayName = 'MenuContainer';

export const MenuItem = React.memo(({ children, onClick, onMouseDown }) => {
  return (
    <div className="menuItem">
      <ButtonNanoPrefab
        className="menuItem__button"
        variant="inverted"
        onClick={onClick}
        onMouseDown={onMouseDown}
      >
        {children}
      </ButtonNanoPrefab>
    </div>
  );
});


MenuItem.displayName = 'MenuItem';
