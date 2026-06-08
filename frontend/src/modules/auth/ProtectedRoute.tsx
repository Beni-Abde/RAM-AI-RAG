import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/modules/assistant/auth/AuthContext.jsx';

interface ProtectedRouteProps {
    children: ReactNode;
    allowGuest?: boolean;
}

export function ProtectedRoute({ children, allowGuest = false }: ProtectedRouteProps) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#0A1E40]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#C8102E]"></div>
            </div>
        );
    }

    // If no user (should not happen due to ensureGuest, but safe to check)
    if (!user) {
        return <Navigate to="/connexion" state={{ from: location }} replace />;
    }

    // If user is guest and guests are not allowed
    if (!allowGuest && user.role === 'GUEST') {
        return <Navigate to="/connexion" state={{ from: location }} replace />;
    }

    return <>{children}</>;
}
