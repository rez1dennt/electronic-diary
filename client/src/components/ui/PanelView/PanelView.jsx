import './PanelView.scss'
import { Layout } from '../layout/layout'
import React from 'react';

export const PanelView = React.memo(({
                                       className = "",
                                       children,
                                       ...props
                                     }) => {
  return (
    <Layout scroll={false} orientation='vertical' className={`panelView ${className}`} {...props}>
      {children}
    </Layout>
  )
});

PanelView.displayName = 'PanelView';