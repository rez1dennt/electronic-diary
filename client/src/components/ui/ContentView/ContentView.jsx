import './ContentView.scss';

import { Layout } from '../layout/layout';
import { ActionBar } from '../ActionBar/ActionBar';
import React from 'react';

export const ContentView = React.memo(({
  children,
  className = "",
  side = "both",
  editBar,
  toolsBar,
  fabButton,
  isPage = false,

  hasBlur=true,

  handleBack, 
  mobileTitle, 
  desktopTitle, 

  ...props
}) => {
  return (
    <Layout
      className={`contentView ${isPage ? "contentView__page" : ""} ${hasBlur ? "contentView__blur" : ""} ${className}`}
      {...props}
    >
      {isPage && (<ActionBar hasBlur={hasBlur} mobileTitle={mobileTitle} desktopTitle={desktopTitle} handleBack={handleBack} editBar={editBar} toolsBar={toolsBar} fabButton={fabButton} />)}
      {children}
    </Layout>
  )
});

ContentView.displayName = 'ContentView';