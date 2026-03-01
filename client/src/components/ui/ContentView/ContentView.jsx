import './ContentView.scss';

import { Layout } from '../layout/layout';
import { ActionBar } from '../ActionBar/ActionBar';
import React from 'react';

export const ContentView = React.memo(({
  children,
  className = "",
  gap,
  side = "both",
  editBar,
  toolsBar,
  fabButton,
  isPage = false,

  hasBlur=true,

  handleBack, 
  title, 

  ...props
}) => {
  // const resolvedGap = isPage ? { mobile: "50px", md: "60px" } : gap;

  return (
    <Layout
      className={`contentView ${isPage ? "contentView__page" : ""} ${hasBlur ? "contentView__blur" : ""} ${className}`}
      // gap={resolvedGap}
      {...props}
    >
      {isPage && (<ActionBar hasBlur={hasBlur} title={title} handleBack={handleBack} editBar={editBar} toolsBar={toolsBar} fabButton={fabButton} />)}
      {children}
    </Layout>
  )
});

ContentView.displayName = 'ContentView';
