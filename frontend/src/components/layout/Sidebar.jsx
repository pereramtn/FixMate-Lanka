
import { NavLink, useNavigate } from "react-router-dom";

import {
    FaHome,
    FaUsers,
    FaUser,
    FaTools,
    FaClipboardList,
    FaCalendarAlt,
    FaBell,
    FaStar,
    FaTags,
    FaChartLine,
    FaSignOutAlt,
    FaUserCheck
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";

import logo from "../../assets/images/fixmate-logo.png";

import "./Sidebar.css";

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const role = user?.role;

    const customerMenu = [
        { title: "Dashboard", path: "/customer/dashboard", icon: <FaHome /> },
        { title: "Find Professionals", path: "/customer/providers", icon: <FaUsers /> },
        { title: "My Bookings", path: "/customer/bookings", icon: <FaCalendarAlt /> },
        { title: "Notifications", path: "/customer/notifications", icon: <FaBell /> },
        { title: "My Reviews", path: "/customer/reviews", icon: <FaStar /> }
    ];

    const providerMenu = [
        { title: "Dashboard", path: "/provider/dashboard", icon: <FaHome /> },
        { title: "Booking Requests", path: "/provider/bookings", icon: <FaClipboardList /> },
        { title: "My Services", path: "/provider/services", icon: <FaTools /> },
        { title: "My Reviews", path: "/provider/reviews", icon: <FaStar /> },
        { title: "Notifications", path: "/provider/notifications", icon: <FaBell /> }
    ];

    const adminMenu = [
        { title: "Dashboard", path: "/admin/dashboard", icon: <FaHome /> },
        { title: "Manage Users", path: "/admin/users", icon: <FaUsers /> },
        { title: "Provider Applications", path: "/admin/provider-applications", icon: <FaUserCheck /> },
        { title: "Manage Categories", path: "/admin/categories", icon: <FaTags /> },
        { title: "Manage Bookings", path: "/admin/bookings", icon: <FaCalendarAlt /> },
        { title: "Manage Reviews", path: "/admin/reviews", icon: <FaStar /> },
        { title: "Reports", path: "/admin/reports", icon: <FaChartLine /> }
    ];

    const menuItems =
        role === "admin"
            ? adminMenu
            : role === "provider"
                ? providerMenu
                : customerMenu;

    const handleLogout = () => {
        logout();
        onClose();
        navigate("/login", { replace: true });
    };

    return (
        <aside
            className={`dashboard-sidebar ${isOpen ? "mobile-open" : ""}`}
        >
            {/* Logo */}
            <div className="sidebar-brand">
                <img src={logo} alt="FixMate Lanka Logo" />

                <div className="sidebar-brand-text">
                    <h4>FixMate</h4>
                    <span>LANKA</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-navigation">

                <p className="sidebar-section-title">
                    MAIN MENU
                </p>

                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        title={item.title}
                        onClick={onClose}
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? "active" : ""}`
                        }
                    >
                        <span className="sidebar-link-icon">
                            {item.icon}
                        </span>

                        <span className="sidebar-link-text">
                            {item.title}
                        </span>
                    </NavLink>
                ))}

                <p className="sidebar-section-title sidebar-account-title">
                    ACCOUNT
                </p>

                <NavLink
                    to={`/${role}/profile`}
                    title="My Profile"
                    onClick={onClose}
                    className={({ isActive }) =>
                        `sidebar-link ${isActive ? "active" : ""}`
                    }
                >
                    <span className="sidebar-link-icon">
                        <FaUser />
                    </span>

                    <span className="sidebar-link-text">
                        My Profile
                    </span>
                </NavLink>

            </nav>

            {/* Bottom */}
            <div className="sidebar-bottom">

                <button
                    type="button"
                    className="sidebar-logout"
                    title="Logout"
                    onClick={handleLogout}
                >
                    <FaSignOutAlt />

                    <span className="sidebar-link-text">
                        Logout
                    </span>
                </button>

                <p className="sidebar-version">
                    FixMate Lanka © {new Date().getFullYear()}
                </p>

            </div>
        </aside>
    );
};

export default Sidebar;
