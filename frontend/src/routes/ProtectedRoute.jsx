
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({
    allowedRoles,
    requireApprovedProvider = false
}) => {
    const { user, loading, isAuthenticated } = useAuth();

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center min-vh-100">
                <div className="spinner-border text-warning" role="status">
                    <span className="visually-hidden">
                        Loading...
                    </span>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        if (user.role === "admin") {
            return <Navigate to="/admin/dashboard" replace />;
        }

        if (user.role === "provider") {
            return <Navigate to="/provider/application" replace />;
        }

        return <Navigate to="/customer/dashboard" replace />;
    }

    // Provider dashboard approval protection
    if (
        requireApprovedProvider &&
        user.role === "provider" &&
        user.providerVerificationStatus !== "approved"
    ) {
        if (user.providerVerificationStatus === "pending") {
            return (
                <Navigate
                    to="/provider/application-pending"
                    replace
                />
            );
        }

        return (
            <Navigate
                to="/provider/application"
                replace
            />
        );
    }

    return <Outlet />;
};

export default ProtectedRoute;
