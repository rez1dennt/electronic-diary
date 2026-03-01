import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hook/useAuth";

const ProtectedRoute = ({
    children,
    redirectTo = "/login",
    requireUnlock = false,
}) => {
    const { initialized, isAuthenticated, isUnlocked } = useAuth();
    const location = useLocation();

    if (!initialized) return <span className="loader"></span>;

    if (!isAuthenticated) {
        return <Navigate to={redirectTo} replace />;
    }

    if (requireUnlock && !isUnlocked) {
        const next = encodeURIComponent(location.pathname + location.search);
        return (
            <Navigate to={`/login?mode=password&redirect=${next}`} replace />
        );
    }

    return children;
};

export default ProtectedRoute;
