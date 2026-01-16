// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hook/useAuth';

const ProtectedRoute = ({ children, redirectTo = "/login" }) => {
    const { initialized, isAuthenticated } = useAuth();

    if (!initialized) return <span className="loader"></span>;
    if (!isAuthenticated) return <Navigate to={redirectTo} replace />;

    return children;
};


export default ProtectedRoute;