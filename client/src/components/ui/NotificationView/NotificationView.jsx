// components/NotificationView.jsx
import { Layout } from "../layout/layout";

export const NotificationView = ({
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
};