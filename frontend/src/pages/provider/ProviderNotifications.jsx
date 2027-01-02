
import { useCallback, useEffect, useState } from "react";

import {
    FaBell,
    FaCheck,
    FaCheckDouble,
    FaSpinner,
    FaCalendarCheck,
    FaTools,
    FaInfoCircle,
    FaSyncAlt
} from "react-icons/fa";

import Swal from "sweetalert2";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import "./ProviderNotifications.css";

const ProviderNotifications = () => {
    const { token } = useAuth();

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processingId, setProcessingId] = useState(null);
    const [markingAll, setMarkingAll] = useState(false);

    const fetchNotifications = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/notifications", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setNotifications(response.data.notifications || []);
            setUnreadCount(response.data.unreadCount || 0);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load notifications."
            );
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchNotifications();
        }
    }, [token, fetchNotifications]);

    const handleMarkAsRead = async (notificationId) => {
        try {
            setProcessingId(notificationId);

            await api.patch(
                `/notifications/${notificationId}/read`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));

        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Unable to Update",
                text:
                    err.response?.data?.message ||
                    "Could not mark notification as read.",
                confirmButtonColor: "#A65324"
            });
        } finally {
            setProcessingId(null);
        }
    };

    const handleMarkAllAsRead = async () => {
        if (unreadCount === 0) return;

        try {
            setMarkingAll(true);

            await api.patch(
                "/notifications/read-all",
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

            setUnreadCount(0);

            Swal.fire({
                icon: "success",
                title: "All Caught Up!",
                text: "All notifications have been marked as read.",
                confirmButtonColor: "#A65324"
            });

        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Unable to Update",
                text:
                    err.response?.data?.message ||
                    "Could not mark all notifications as read.",
                confirmButtonColor: "#A65324"
            });
        } finally {
            setMarkingAll(false);
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case "booking_request":
                return <FaCalendarCheck />;

            case "job_started":
            case "job_completed":
                return <FaTools />;

            default:
                return <FaInfoCircle />;
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString("en-LK", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    if (loading) {
        return (
            <div className="provider-notifications-loading">
                <FaSpinner className="notification-spinner" />
                <p>Loading notifications...</p>
            </div>
        );
    }

    return (
        <div className="provider-notifications-page">

            <div className="provider-notifications-heading">
                <div>
                    <h2>Notifications</h2>
                    <p>Stay updated with your bookings and service activities.</p>
                </div>

                <button
                    className="notification-refresh-btn"
                    onClick={fetchNotifications}
                    title="Refresh notifications"
                >
                    <FaSyncAlt />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="notification-error">
                    <span>{error}</span>

                    <button onClick={fetchNotifications}>
                        Try Again
                    </button>
                </div>
            )}

            {!error && (
                <>
                    <div className="notification-summary">

                        <div className="notification-summary-icon">
                            <FaBell />
                        </div>

                        <div className="notification-summary-info">
                            <h3>{unreadCount}</h3>
                            <p>Unread Notifications</p>
                        </div>

                        <div className="notification-summary-total">
                            <span>Total Notifications</span>
                            <strong>{notifications.length}</strong>
                        </div>

                    </div>

                    <div className="notifications-section-heading">
                        <div>
                            <h4>Recent Notifications</h4>
                            <p>Your latest updates and activities.</p>
                        </div>

                        <button
                            className="mark-all-read-btn"
                            onClick={handleMarkAllAsRead}
                            disabled={unreadCount === 0 || markingAll}
                        >
                            {markingAll ? (
                                <FaSpinner className="notification-small-spinner" />
                            ) : (
                                <FaCheckDouble />
                            )}

                            Mark All as Read
                        </button>
                    </div>

                    {notifications.length === 0 ? (
                        <div className="notifications-empty">
                            <FaBell />
                            <h4>No Notifications Yet</h4>
                            <p>
                                Your booking updates and other notifications
                                will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="provider-notifications-list">

                            {notifications.map((notification) => (
                                <div
                                    className={`provider-notification-card ${
                                        notification.isRead ? "read" : "unread"
                                    }`}
                                    key={notification._id}
                                >

                                    <div className="notification-icon">
                                        {getNotificationIcon(notification.type)}
                                    </div>

                                    <div className="notification-content">

                                        <div className="notification-title-row">
                                            <h5>{notification.title}</h5>

                                            {!notification.isRead && (
                                                <span className="unread-indicator">
                                                    New
                                                </span>
                                            )}
                                        </div>

                                        <p>{notification.message}</p>

                                        <span className="notification-date">
                                            {formatDate(notification.createdAt)}
                                        </span>

                                    </div>

                                    {!notification.isRead && (
                                        <button
                                            className="notification-read-btn"
                                            onClick={() =>
                                                handleMarkAsRead(notification._id)
                                            }
                                            disabled={
                                                processingId === notification._id
                                            }
                                            title="Mark as read"
                                        >
                                            {processingId === notification._id
                                                ? <FaSpinner className="notification-small-spinner" />
                                                : <FaCheck />
                                            }
                                        </button>
                                    )}

                                </div>
                            ))}

                        </div>
                    )}
                </>
            )}

        </div>
    );
};

export default ProviderNotifications;
