import "./menuButton.scss";
import { Button } from "../button/button";
import React, { Children, cloneElement, useMemo, useCallback } from 'react';

export const MenuContainer = React.memo(({ children, className = "" }) => {
  return (
    <div className={`menuContainer ${className}`.trim()}>
      {children}
    </div>
  );
});


MenuContainer.displayName = 'MenuContainer';

export const MenuItem = React.memo(({ children, onClick }) => {
  return (
    <div className="menuItem">
      <Button
        className="menuItem__button"
        variant="transparent"
        isWide
        onClick={onClick}
      >
        {children}
      </Button>
    </div>
  );
});


MenuItem.displayName = 'MenuItem';