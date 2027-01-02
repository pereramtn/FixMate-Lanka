
import {
    FaClipboardList,
    FaCheckCircle,
    FaClock,
    FaStar,
    FaCalendarCheck,
    FaArrowRight,
    FaTools,
    FaBell
} from "react-icons/fa";

import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import "./ProviderDashboard.css";

const ProviderDashboard = () => {

    const { user } = useAuth();

    const firstName = user?.fullName?.split(" ")[0] || "Provider";

    const stats = [
        {
            title: "Total Requests",
            value: "0",
            icon: <FaClipboardList />,
            color: "orange",
            description: "All received bookings"
        },
        {
            title: "Accepted Jobs",
            value: "0",
            icon: <FaCheckCircle />,
            color: "green",
            description: "Requests you accepted"
        },
        {
            title: "Pending Requests",
            value: "0",
            icon: <FaClock />,
            color: "yellow",
            description: "Waiting for your response"
        },
        {
            title: "Average Rating",
            value: "0.0",
            icon: <FaStar />,
            color: "brown",
            description: "Your customer rating"
        }
    ];

    return (
        <div className="provider-dashboard">

            {/* Welcome Section */}
            <div className="provider-welcome-section">

                <div className="provider-welcome-content">
                    <span className="provider-welcome-label">
                        PROVIDER WORKSPACE
                    </span>

                    <h2>
                        Welcome back, {firstName}!
                    </h2>

                    <p>
                        Manage your service requests, track your jobs
                        and grow your business with FixMate Lanka.
                    </p>

                    <Link
                        to="/provider/bookings"
                        className="provider-welcome-button"
                    >
                        View Booking Requests
                        <FaArrowRight />
                    </Link>
                </div>

                <div className="provider-welcome-icon">
                    <FaTools />
                </div>

            </div>


            {/* Statistics Section */}
            <div className="provider-section-heading">
                <div>
                    <h4>Overview</h4>
                    <p>Here is a summary of your service activities.</p>
                </div>
            </div>

            <div className="provider-stats-grid">

                {stats.map((stat, index) => (
                    <div
                        className="provider-stat-card"
                        key={index}
                    >

                        <div className={`provider-stat-icon ${stat.color}`}>
                            {stat.icon}
                        </div>

                        <div className="provider-stat-details">
                            <p>{stat.title}</p>
                            <h3>{stat.value}</h3>
                            <span>{stat.description}</span>
                        </div>

                    </div>
                ))}

            </div>


            {/* Quick Actions */}
            <div className="provider-section-heading provider-quick-heading">
                <div>
                    <h4>Quick Actions</h4>
                    <p>Access your frequently used features.</p>
                </div>
            </div>

            <div className="provider-quick-actions">

                <Link
                    to="/provider/bookings"
                    className="provider-action-card"
                >
                    <div className="provider-action-icon">
                        <FaCalendarCheck />
                    </div>

                    <div>
                        <h5>Manage Bookings</h5>
                        <p>View and respond to customer requests.</p>
                    </div>

                    <FaArrowRight className="provider-action-arrow" />
                </Link>


                <Link
                    to="/provider/services"
                    className="provider-action-card"
                >
                    <div className="provider-action-icon">
                        <FaTools />
                    </div>

                    <div>
                        <h5>My Services</h5>
                        <p>Manage your skills and service areas.</p>
                    </div>

                    <FaArrowRight className="provider-action-arrow" />
                </Link>


                <Link
                    to="/provider/notifications"
                    className="provider-action-card"
                >
                    <div className="provider-action-icon">
                        <FaBell />
                    </div>

                    <div>
                        <h5>Notifications</h5>
                        <p>Check your latest notifications.</p>
                    </div>

                    <FaArrowRight className="provider-action-arrow" />
                </Link>

            </div>

        </div>
    );
};

export default ProviderDashboard;
