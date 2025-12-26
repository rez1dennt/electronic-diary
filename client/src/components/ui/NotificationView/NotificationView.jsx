import { Layout } from "../layout/layout";
import React from "react";

export const NotificationView = React.memo(({
                                              children,
                                              className = "",
                                              isAI = false,
                                              onClick,
                                              ...props
                                            }) => {
  return (
    <Layout
      className={`notification ${isAI ? "ai" : ""} ${className}`}
      {...props}
    >
      {children}
    </Layout>
  );
});

NotificationView.displayName = 'NotificationView';