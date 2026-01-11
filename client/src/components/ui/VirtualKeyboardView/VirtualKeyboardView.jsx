import "./VirtualKeyboardView.scss"
import { Layout } from "../layout/layout"
import React from "react";

export const VirtualKeyboardView = React.memo(({
                                                 className,
                                                 children,
                                                 ...props
                                               }) => {
  return (
    <Layout orientation="vertical" className={`virtual__keyboard ${className}`} {...props}>
      {children}
    </Layout>
  )
});

VirtualKeyboardView.displayName = 'VirtualKeyboardView';