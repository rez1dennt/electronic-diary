import './ContentView.scss';
import UIComponent from '../UIComponent/UIComponent';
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
                                         ...props
                                       }) => {
  return (
    <Layout
      className={`contentView ${className}`}
      {...props}
    >
      {isPage && (<ActionBar editBar={editBar} toolsBar={toolsBar} fabButton={fabButton} />)}
      {children}
    </Layout>
  )
});

ContentView.displayName = 'ContentView';