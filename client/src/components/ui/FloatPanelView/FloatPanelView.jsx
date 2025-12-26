import './FloatPanelView.scss'
import { ContentView } from '../ContentView/ContentView'
import React from 'react';

export const FloatPanelView = React.memo(({
                                            className = "",
                                            children,
                                            ...props
                                          }) => {
  return (
    <ContentView scroll="false" orientation='vertical' className={`floatPanelView ${className}`} {...props}>
      {children}
    </ContentView>
  )
});

FloatPanelView.displayName = 'FloatPanelView';