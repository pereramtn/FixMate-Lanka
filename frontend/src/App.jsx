
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Home from "./pages/public/Home";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";

// Admin Pages
import ProviderApplications from "./pages/admin/ProviderApplications";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageCategories from "./pages/admin/ManageCategories";
import ManageBookings from "./pages/admin/ManageBookings";
import ManageReviews from "./pages/admin/ManageReviews";
import Reports from "./pages/admin/Reports";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminDashboard from "./pages/admin/AdminDashboard";

// Provider Pages
import ProviderApplication from "./pages/provider/ProviderApplication";
import ProviderApplicationPending from "./pages/provider/ProviderApplicationPending";
import ProviderDashboard from "./pages/provider/ProviderDashboard";
import ProviderBookings from "./pages/provider/ProviderBookings";
import ProviderServices from "./pages/provider/ProviderServices";
import ProviderReviews from "./pages/provider/ProviderReviews";
import ProviderNotifications from "./pages/provider/ProviderNotifications";
import ProviderProfile from "./pages/provider/ProviderProfile";

import DashboardLayout from "./components/layout/DashboardLayout";

import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                theme="colored"
            />

            <Routes>

                {/* PUBLIC ROUTES */}

                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/verify-email" element={<VerifyEmail />} />


                {/* CUSTOMER ROUTES */}

                <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
                    <Route element={<DashboardLayout />}>
                        <Route
                            path="/customer/dashboard"
                            element={<h1>Customer Dashboard</h1>}
                        />

                        <Route
                            path="/customer/providers"
                            element={<h1>Find Professionals</h1>}
                        />

                        <Route
                            path="/customer/bookings"
                            element={<h1>My Bookings</h1>}
                        />

                        <Route
                            path="/customer/notifications"
                            element={<h1>Notifications</h1>}
                        />

                        <Route
                            path="/customer/reviews"
                            element={<h1>My Reviews</h1>}
                        />

                        <Route
                            path="/customer/profile"
                            element={<h1>My Profile</h1>}
                        />
                    </Route>
                </Route>


                {/* PROVIDER APPLICATION ROUTES */}

                <Route element={<ProtectedRoute allowedRoles={["provider"]} />}>
                    <Route
                        path="/provider/application"
                        element={<ProviderApplication />}
                    />

                    <Route
                        path="/provider/application-pending"
                        element={<ProviderApplicationPending />}
                    />


                </Route>


                {/* APPROVED PROVIDER ROUTES */}

                <Route
                    element={
                        <ProtectedRoute
                            allowedRoles={["provider"]}
                            requireApprovedProvider={true}
                        />
                    }
                >
                    <Route element={<DashboardLayout />}>

                        {/* Provider Dashboard */}
                        <Route
                            path="/provider/dashboard"
                            element={<ProviderDashboard />}
                        />

                        <Route
                            path="/provider/bookings"
                            element={<ProviderBookings />}
                        />

                        <Route
                            path="/provider/services"
                            element={<ProviderServices />}
                        />

                        <Route
                            path="/provider/reviews"
                            element={<ProviderReviews />}
                        />

                        <Route
                            path="/provider/notifications"
                            element={<ProviderNotifications />}
                        />

                        <Route
                            path="profile"
                            element={<ProviderProfile />}
                        />

                    </Route>
                </Route>


                {/* ADMIN ROUTES */}

                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                    <Route element={<DashboardLayout />}>

                        <Route
                            path="/admin/dashboard"
                            element={<AdminDashboard />} />

                        <Route
                            path="/admin/users"
                            element={<ManageUsers />}
                        />

                        <Route
                            path="/admin/provider-applications"
                            element={<ProviderApplications />}
                        />

                        <Route
                            path="/admin/categories"
                            element={<ManageCategories />}
                        />

                        <Route path="/admin/bookings" element={<ManageBookings />} />

                        <Route path="/admin/reviews" element={<ManageReviews />} />

                        <Route path="/admin/reports" element={<Reports />} />

                        <Route path="/admin/profile" element={<AdminProfile />} />

                    </Route>
                </Route>


                {/* 404 */}

                <Route
                    path="*"
                    element={<h1>404 - Page Not Found</h1>}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
