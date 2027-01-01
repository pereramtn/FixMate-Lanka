
import { useCallback, useEffect, useState } from "react";
import {
    FaUsers,
    FaUser,
    FaUserTie,
    FaUserCheck,
    FaUserSlash,
    FaClock,
    FaCheckCircle,
    FaCalendarCheck,
    FaClipboardList,
    FaTags,
    FaStar,
    FaSyncAlt,
    FaChartBar,
    FaHourglassHalf,
    FaTimesCircle
} from "react-icons/fa";

import api from "../../services/api";
import "./AdminDashboard.css";

const AdminDashboard = () => {
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const fetchDashboardStats = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await api.get("/admin/dashboard");

            if (response.data.success) {
                setStatistics(response.data.statistics);
            } else {
                setError("Unable to load dashboard statistics.");
            }
        } catch (err) {
            console.error("Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard statistics. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardStats();
    }, [fetchDashboardStats]);

    const userCards = [
        {
            title: "Total Customers",
            value: statistics?.users?.totalCustomers ?? 0,
            icon: <FaUser />,
            color: "brown",
            description: "Registered customers"
        },
        {
            title: "Total Providers",
            value: statistics?.users?.totalProviders ?? 0,
            icon: <FaUserTie />,
            color: "orange",
            description: "Registered service providers"
        },
        {
            title: "Active Users",
            value: statistics?.users?.activeUsers ?? 0,
            icon: <FaUserCheck />,
            color: "green",
            description: "Currently active accounts"
        },
        {
            title: "Suspended Users",
            value: statistics?.users?.suspendedUsers ?? 0,
            icon: <FaUserSlash />,
            color: "red",
            description: "Suspended accounts"
        }
    ];

    const providerCards = [
        {
            title: "Pending Providers",
            value: statistics?.providers?.pending ?? 0,
            icon: <FaClock />,
            color: "orange",
            description: "Waiting for approval"
        },
        {
            title: "Approved Providers",
            value: statistics?.providers?.approved ?? 0,
            icon: <FaCheckCircle />,
            color: "green",
            description: "Verified service providers"
        },
        {
            title: "Rejected Providers",
            value: statistics?.providers?.rejected ?? 0,
            icon: <FaTimesCircle />,
            color: "red",
            description: "Rejected applications"
        }
    ];

    const bookingCards = [
        {
            title: "Total Bookings",
            value: statistics?.bookings?.total ?? 0,
            icon: <FaCalendarCheck />,
            color: "brown",
            description: "All service bookings"
        },
        {
            title: "Pending Bookings",
            value: statistics?.bookings?.pending ?? 0,
            icon: <FaHourglassHalf />,
            color: "orange",
            description: "Awaiting provider response"
        },
        {
            title: "Accepted Bookings",
            value: statistics?.bookings?.accepted ?? 0,
            icon: <FaCheckCircle />,
            color: "green",
            description: "Accepted requests"
        },
        {
            title: "In Progress",
            value: statistics?.bookings?.inProgress ?? 0,
            icon: <FaClipboardList />,
            color: "blue",
            description: "Currently ongoing services"
        },
        {
            title: "Completed Bookings",
            value: statistics?.bookings?.completed ?? 0,
            icon: <FaCheckCircle />,
            color: "green",
            description: "Successfully completed"
        },
        {
            title: "Cancelled Bookings",
            value: statistics?.bookings?.cancelled ?? 0,
            icon: <FaTimesCircle />,
            color: "red",
            description: "Cancelled service requests"
        }
    ];

    const totalBookings = statistics?.bookings?.total ?? 0;

    const bookingStatuses = [
        {
            label: "Pending",
            value: statistics?.bookings?.pending ?? 0,
            color: "#E87924"
        },
        {
            label: "Accepted",
            value: statistics?.bookings?.accepted ?? 0,
            color: "#3498DB"
        },
        {
            label: "In Progress",
            value: statistics?.bookings?.inProgress ?? 0,
            color: "#8E6CCF"
        },
        {
            label: "Completed",
            value: statistics?.bookings?.completed ?? 0,
            color: "#198754"
        },
        {
            label: "Rejected",
            value: statistics?.bookings?.rejected ?? 0,
            color: "#DC3545"
        },
        {
            label: "Cancelled",
            value: statistics?.bookings?.cancelled ?? 0,
            color: "#81746D"
        }
    ];

    const providerTotal =
        (statistics?.providers?.pending ?? 0) +
        (statistics?.providers?.approved ?? 0) +
        (statistics?.providers?.rejected ?? 0);

    const providerStatuses = [
        {
            label: "Approved",
            value: statistics?.providers?.approved ?? 0,
            color: "#198754"
        },
        {
            label: "Pending",
            value: statistics?.providers?.pending ?? 0,
            color: "#E87924"
        },
        {
            label: "Rejected",
            value: statistics?.providers?.rejected ?? 0,
            color: "#DC3545"
        }
    ];

    const getPercentage = (value, total) => {
        if (!total) return 0;
        return Math.round((value / total) * 100);
    };

    const formatNumber = (value) => {
        return Number(value || 0).toLocaleString();
    };

    if (loading) {
        return (
            <div className="admin-dashboard-loading">
                <div className="dashboard-spinner"></div>
                <h3>Loading Dashboard</h3>
                <p>Please wait while we collect your statistics...</p>
            </div>
        );
    }

    if (error && !statistics) {
        return (
            <div className="admin-dashboard-error">
                <div className="dashboard-error-icon">
                    <FaChartBar />
                </div>
                <h3>Unable to Load Dashboard</h3>
                <p>{error}</p>
                <button
                    className="dashboard-retry-btn"
                    onClick={() => fetchDashboardStats()}
                >
                    <FaSyncAlt /> Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">

            {/* Dashboard Header */}
            <div className="admin-dashboard-header">
                <div>
                    <span className="dashboard-welcome">
                        WELCOME BACK, ADMIN
                    </span>

                    <h2>Dashboard Overview</h2>

                    <p>
                        Here's what's happening with your FixMate Lanka platform.
                    </p>
                </div>

                <button
                    className="dashboard-refresh-btn"
                    onClick={() => fetchDashboardStats(true)}
                    disabled={refreshing}
                >
                    <FaSyncAlt className={refreshing ? "refresh-spinning" : ""} />
                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="dashboard-inline-error">
                    {error}
                </div>
            )}

            {/* User Statistics */}
            <section className="dashboard-section">
                <div className="dashboard-section-heading">
                    <div className="section-heading-icon">
                        <FaUsers />
                    </div>

                    <div>
                        <h3>User Statistics</h3>
                        <p>Overview of registered platform users</p>
                    </div>
                </div>

                <div className="dashboard-stats-grid">
                    {userCards.map((card, index) => (
                        <div
                            className={`dashboard-stat-card ${card.color}`}
                            key={card.title}
                            style={{ animationDelay: `${index * 0.08}s` }}
                        >
                            <div className="stat-card-top">
                                <div className="stat-card-icon">
                                    {card.icon}
                                </div>

                                <span className="stat-card-label">
                                    {card.title}
                                </span>
                            </div>

                            <h2 className="stat-card-value">
                                {formatNumber(card.value)}
                            </h2>

                            <p className="stat-card-description">
                                {card.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Provider Statistics */}
            <section className="dashboard-section">
                <div className="dashboard-section-heading">
                    <div className="section-heading-icon orange">
                        <FaUserTie />
                    </div>

                    <div>
                        <h3>Service Provider Statistics</h3>
                        <p>Provider verification and application overview</p>
                    </div>
                </div>

                <div className="dashboard-stats-grid provider-grid">
                    {providerCards.map((card, index) => (
                        <div
                            className={`dashboard-stat-card ${card.color}`}
                            key={card.title}
                            style={{ animationDelay: `${index * 0.08}s` }}
                        >
                            <div className="stat-card-top">
                                <div className="stat-card-icon">
                                    {card.icon}
                                </div>

                                <span className="stat-card-label">
                                    {card.title}
                                </span>
                            </div>

                            <h2 className="stat-card-value">
                                {formatNumber(card.value)}
                            </h2>

                            <p className="stat-card-description">
                                {card.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Booking Statistics */}
            <section className="dashboard-section">
                <div className="dashboard-section-heading">
                    <div className="section-heading-icon">
                        <FaCalendarCheck />
                    </div>

                    <div>
                        <h3>Booking Statistics</h3>
                        <p>Monitor all service booking activities</p>
                    </div>
                </div>

                <div className="dashboard-stats-grid booking-grid">
                    {bookingCards.map((card, index) => (
                        <div
                            className={`dashboard-stat-card ${card.color}`}
                            key={card.title}
                            style={{ animationDelay: `${index * 0.07}s` }}
                        >
                            <div className="stat-card-top">
                                <div className="stat-card-icon">
                                    {card.icon}
                                </div>

                                <span className="stat-card-label">
                                    {card.title}
                                </span>
                            </div>

                            <h2 className="stat-card-value">
                                {formatNumber(card.value)}
                            </h2>

                            <p className="stat-card-description">
                                {card.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Other Statistics */}
            <section className="dashboard-section">
                <div className="dashboard-section-heading">
                    <div className="section-heading-icon orange">
                        <FaChartBar />
                    </div>

                    <div>
                        <h3>Platform Performance</h3>
                        <p>Additional platform information</p>
                    </div>
                </div>

                <div className="dashboard-stats-grid other-stats-grid">
                    <div
                        className="dashboard-stat-card orange"
                        style={{ animationDelay: "0.1s" }}
                    >
                        <div className="stat-card-top">
                            <div className="stat-card-icon">
                                <FaTags />
                            </div>
                            <span className="stat-card-label">
                                Active Categories
                            </span>
                        </div>

                        <h2 className="stat-card-value">
                            {formatNumber(statistics?.categories?.total)}
                        </h2>

                        <p className="stat-card-description">
                            Available service categories
                        </p>
                    </div>

                    <div
                        className="dashboard-stat-card brown"
                        style={{ animationDelay: "0.18s" }}
                    >
                        <div className="stat-card-top">
                            <div className="stat-card-icon">
                                <FaStar />
                            </div>
                            <span className="stat-card-label">
                                Total Reviews
                            </span>
                        </div>

                        <h2 className="stat-card-value">
                            {formatNumber(statistics?.reviews?.total)}
                        </h2>

                        <p className="stat-card-description">
                            Customer feedback received
                        </p>
                    </div>

                    <div
                        className="dashboard-stat-card green"
                        style={{ animationDelay: "0.26s" }}
                    >
                        <div className="stat-card-top">
                            <div className="stat-card-icon">
                                <FaStar />
                            </div>
                            <span className="stat-card-label">
                                Average Rating
                            </span>
                        </div>

                        <h2 className="stat-card-value">
                            {Number(statistics?.reviews?.averageRating ?? 0).toFixed(2)}
                            <span className="rating-out-of"> / 5</span>
                        </h2>

                        <p className="stat-card-description">
                            Overall customer satisfaction
                        </p>
                    </div>
                </div>
            </section>

            {/* Dashboard Charts */}
            <section className="dashboard-section">
                <div className="dashboard-section-heading">
                    <div className="section-heading-icon">
                        <FaChartBar />
                    </div>

                    <div>
                        <h3>Analytics Overview</h3>
                        <p>Visual summary of platform activities</p>
                    </div>
                </div>

                <div className="dashboard-analytics-grid">

                    {/* Booking Status */}
                    <div className="dashboard-analytics-card">
                        <div className="analytics-card-header">
                            <div>
                                <h4>Booking Overview</h4>
                                <p>Bookings by current status</p>
                            </div>

                            <div className="analytics-header-icon">
                                <FaCalendarCheck />
                            </div>
                        </div>

                        <div className="analytics-total">
                            <h2>{formatNumber(totalBookings)}</h2>
                            <span>Total Bookings</span>
                        </div>

                        <div className="analytics-progress-list">
                            {bookingStatuses.map((item) => (
                                <div
                                    className="analytics-progress-item"
                                    key={item.label}
                                >
                                    <div className="progress-item-info">
                                        <span>
                                            <i style={{ background: item.color }}></i>
                                            {item.label}
                                        </span>

                                        <strong>
                                            {formatNumber(item.value)}
                                        </strong>
                                    </div>

                                    <div className="analytics-progress-track">
                                        <div
                                            className="analytics-progress-fill"
                                            style={{
                                                width: `${getPercentage(item.value, totalBookings)}%`,
                                                background: item.color
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Provider Verification */}
                    <div className="dashboard-analytics-card">
                        <div className="analytics-card-header">
                            <div>
                                <h4>Provider Verification</h4>
                                <p>Provider application status</p>
                            </div>

                            <div className="analytics-header-icon orange">
                                <FaUserCheck />
                            </div>
                        </div>

                        <div className="analytics-total">
                            <h2>{formatNumber(providerTotal)}</h2>
                            <span>Total Providers</span>
                        </div>

                        <div className="provider-analytics-list">
                            {providerStatuses.map((item) => (
                                <div
                                    className="provider-analytics-item"
                                    key={item.label}
                                >
                                    <div
                                        className="provider-status-circle"
                                        style={{
                                            borderColor: item.color,
                                            color: item.color
                                        }}
                                    >
                                        {getPercentage(item.value, providerTotal)}%
                                    </div>

                                    <div className="provider-status-details">
                                        <strong>{item.label}</strong>
                                        <span>
                                            {formatNumber(item.value)} providers
                                        </span>
                                    </div>

                                    <div className="provider-status-bar">
                                        <div
                                            style={{
                                                width: `${getPercentage(item.value, providerTotal)}%`,
                                                background: item.color
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Dashboard Footer Note */}
            <div className="dashboard-bottom-note">
                <div className="bottom-note-icon">
                    <FaChartBar />
                </div>

                <div>
                    <strong>FixMate Lanka Administration</strong>
                    <p>
                        Monitor users, service providers, bookings and platform performance
                        from one place.
                    </p>
                </div>
            </div>

        </div>
    );
};

export default AdminDashboard;
