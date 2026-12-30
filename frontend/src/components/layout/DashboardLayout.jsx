
import { useState, useEffect } from "react";

import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

import "./DashboardLayout.css";

const DashboardLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const location = useLocation();

    // Close mobile sidebar when navigating
    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);

    const handleMenuClick = () => {
        setSidebarOpen((previous) => !previous);
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <Sidebar
                isOpen={sidebarOpen}
                onClose={closeSidebar}
            />

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="dashboard-sidebar-overlay"
                    onClick={closeSidebar}
                />
            )}

            {/* Main Content */}
            <div className="dashboard-main">

                {/* Navbar */}
                <Navbar
                    onMenuClick={handleMenuClick}
                />

                {/* Page Content */}
                <main className="dashboard-content">
                    <Outlet />
                </main>

                {/* Footer */}
                <Footer />

            </div>

        </div>
    );
};

export default DashboardLayout;
