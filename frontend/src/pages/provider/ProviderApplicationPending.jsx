
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaClock,
    FaCheckCircle,
    FaSignOutAlt,
    FaSyncAlt
} from "react-icons/fa";

import Swal from "sweetalert2";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import "./ProviderApplicationPending.css";

const ProviderApplicationPending = () => {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [application, setApplication] = useState(null);

    const showAlert = (options) => {
        return Swal.fire({
            background: "#F8F5F1",
            color: "#24140F",
            confirmButtonColor: "#A65324",
            buttonsStyling: true,
            customClass: {
                popup: "fixmate-swal-popup",
                title: "fixmate-swal-title",
                htmlContainer: "fixmate-swal-content",
                confirmButton: "fixmate-swal-confirm"
            },
            ...options
        });
    };

    const fetchApplicationStatus = async () => {
        try {
            setLoading(true);

            const response = await api.get(
                "/provider-applications/me",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const applicationData = response.data.application;

            setApplication(applicationData);

            if (applicationData.status === "approved") {
                await showAlert({
                    icon: "success",
                    title: "Application Approved!",
                    text: "Congratulations! You can now access your provider dashboard.",
                    confirmButtonText: "Go to Dashboard"
                });

                navigate("/provider/dashboard", {
                    replace: true
                });

                return;
            }

            if (applicationData.status === "rejected") {
                navigate("/provider/application-rejected", {
                    replace: true
                });
            }

        } catch (error) {
            console.error(
                "Application Status Error:",
                error.response?.data || error.message
            );

            showAlert({
                icon: "error",
                title: "Unable to Load Status",
                text:
                    error.response?.data?.message ||
                    "Unable to retrieve your application status.",
                confirmButtonText: "OK"
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplicationStatus();
    }, []);

    const handleLogout = async () => {
        const result = await showAlert({
            icon: "question",
            title: "Logout?",
            text: "Are you sure you want to logout?",
            showCancelButton: true,
            confirmButtonText: "Yes, Logout",
            cancelButtonText: "Cancel"
        });

        if (result.isConfirmed) {
            logout();
            navigate("/login", { replace: true });
        }
    };

    if (loading) {
    return (
        <div className="application-pending-loading">
            <div className="spinner-border" role="status" />
            <p>Checking your application status...</p>
        </div>
    );
}

    return (
        <div className="application-pending-page">

            <div className="application-pending-card">

                <div className="pending-icon">
                    <FaClock />
                </div>

                <span className="pending-label">
                    APPLICATION STATUS
                </span>

                <h1>Application Under Review</h1>

                <p className="pending-description">
                    Thank you for submitting your FixMate Lanka
                    service provider application.
                </p>

                <div className="pending-status">
                    <FaClock />

                    <div>
                        <strong>Pending Admin Approval</strong>

                        <span>
                            Our administration team is reviewing
                            your information and documents.
                        </span>
                    </div>
                </div>

                <div className="pending-steps">

                    <div className="pending-step completed">
                        <FaCheckCircle />

                        <div>
                            <strong>Application Submitted</strong>
                            <span>Your application was received successfully.</span>
                        </div>
                    </div>

                    <div className="pending-step active">
                        <FaClock />

                        <div>
                            <strong>Admin Verification</strong>
                            <span>
                                Your application is waiting for review.
                            </span>
                        </div>
                    </div>

                    <div className="pending-step">
                        <FaCheckCircle />

                        <div>
                            <strong>Provider Dashboard Access</strong>
                            <span>
                                Available after approval.
                            </span>
                        </div>
                    </div>

                </div>

                {application?.createdAt && (
                    <p className="pending-date">
                        Submitted on:{" "}
                        {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                )}

                <div className="pending-actions">

                    <button
                        type="button"
                        className="pending-refresh-btn"
                        onClick={fetchApplicationStatus}
                    >
                        <FaSyncAlt />
                        Refresh Status
                    </button>

                    <button
                        type="button"
                        className="pending-logout-btn"
                        onClick={handleLogout}
                    >
                        <FaSignOutAlt />
                        Logout
                    </button>

                </div>

                <p className="pending-footer">
                    Thank you for choosing FixMate Lanka!
                </p>

            </div>

        </div>
    );
};

export default ProviderApplicationPending;
