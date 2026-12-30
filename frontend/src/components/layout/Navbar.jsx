
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
    FaUserCircle,
    FaClock,
    FaBars
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";

import "./Navbar.css";

const Navbar = ({ onMenuClick }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const { user } = useAuth();

    const [currentTime, setCurrentTime] = useState(new Date());

    // Real-time clock
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Page titles
    const pageTitles = {
        "/customer/dashboard": "Customer Dashboard",
        "/customer/providers": "Find Professionals",
        "/customer/bookings": "My Bookings",
        "/customer/notifications": "Notifications",
        "/customer/reviews": "My Reviews",
        "/customer/profile": "My Profile",

        "/provider/dashboard": "Provider Dashboard",
        "/provider/bookings": "Booking Requests",
        "/provider/services": "My Services",
        "/provider/reviews": "My Reviews",
        "/provider/notifications": "Notifications",
        "/provider/profile": "My Profile",

        "/admin/dashboard": "Admin Dashboard",
        "/admin/users": "Manage Users",
        "/admin/provider-applications": "Provider Applications",
        "/admin/categories": "Manage Categories",
        "/admin/bookings": "Manage Bookings",
        "/admin/reviews": "Manage Reviews",
        "/admin/reports": "Reports",
        "/admin/profile": "My Profile"
    };

    const pageTitle = pageTitles[location.pathname] || "Dashboard";

    const formattedTime = currentTime.toLocaleTimeString("en-LK", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });

    const formattedDate = currentTime.toLocaleDateString("en-LK", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

    const handleProfileClick = () => {
        if (user?.role) {
            navigate(`/${user.role}/profile`);
        }
    };

    const formattedRole = user?.role
        ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
        : "User";

    return (
        <header className="dashboard-navbar">

            {/* Left Section */}
            <div className="navbar-left">

                <button
                    type="button"
                    className="navbar-menu-button"
                    onClick={onMenuClick}
                    aria-label="Open sidebar"
                >
                    <FaBars />
                </button>

                <div className="navbar-page-title">
                    <h5>{pageTitle}</h5>
                </div>

            </div>

            {/* Right Section */}
            <div className="navbar-right">

                {/* Real-time Clock */}
                <div className="navbar-clock">
                    <FaClock />

                    <div>
                        <strong>{formattedTime}</strong>
                        <span>{formattedDate}</span>
                    </div>
                </div>

                {/* User Information */}
                <div className="navbar-user-info">
                    <strong>{user?.fullName || "User"}</strong>
                    <span>{formattedRole}</span>
                </div>

                {/* Profile Icon */}
                <button
                    type="button"
                    className="navbar-profile-button"
                    onClick={handleProfileClick}
                    aria-label="Open my profile"
                >
                    <FaUserCircle />
                </button>

            </div>

        </header>
    );
};

export default Navbar;
