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

  handleBack, 
  mobileTitle, 
  desktopTitle, 

  ...props
}) => {
  return (
    <Layout
      className={`contentView ${className}`}
      {...props}
    >
      {isPage && (<ActionBar mobileTitle={mobileTitle} desktopTitle={desktopTitle} handleBack={handleBack} editBar={editBar} toolsBar={toolsBar} fabButton={fabButton} />)}
      {children}
    </Layout>
  )
});

ContentView.displayName = 'ContentView';