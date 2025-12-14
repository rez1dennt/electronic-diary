// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hook/useAuth';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const isDev = process.env.NODE_ENV === 'development';
  
  // В режиме разработки пропускаем всех
  if (isDev) {
    return children;
  }
  
  // В продакшене проверяем авторизацию
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default ProtectedRoute;