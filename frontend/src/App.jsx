
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Home from "./pages/public/Home";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";

import ProviderApplication from "./pages/provider/ProviderApplication";
import ProviderApplicationPending from "./pages/provider/ProviderApplicationPending";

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
                        <Route
                            path="/provider/dashboard"
                            element={<h1>Provider Dashboard</h1>}
                        />

                        <Route
                            path="/provider/bookings"
                            element={<h1>Booking Requests</h1>}
                        />

                        <Route
                            path="/provider/services"
                            element={<h1>My Services</h1>}
                        />

                        <Route
                            path="/provider/reviews"
                            element={<h1>My Reviews</h1>}
                        />

                        <Route
                            path="/provider/notifications"
                            element={<h1>Notifications</h1>}
                        />

                        <Route
                            path="/provider/profile"
                            element={<h1>My Profile</h1>}
                        />
                    </Route>
                </Route>


                {/* ADMIN ROUTES */}

                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                    <Route element={<DashboardLayout />}>
                        <Route
                            path="/admin/dashboard"
                            element={<h1>Admin Dashboard</h1>}
                        />

                        <Route
                            path="/admin/users"
                            element={<h1>Manage Users</h1>}
                        />

                        <Route
                            path="/admin/provider-applications"
                            element={<h1>Provider Applications</h1>}
                        />

                        <Route
                            path="/admin/categories"
                            element={<h1>Manage Categories</h1>}
                        />

                        <Route
                            path="/admin/bookings"
                            element={<h1>Manage Bookings</h1>}
                        />

                        <Route
                            path="/admin/reviews"
                            element={<h1>Manage Reviews</h1>}
                        />

                        <Route
                            path="/admin/reports"
                            element={<h1>Reports</h1>}
                        />

                        <Route
                            path="/admin/profile"
                            element={<h1>My Profile</h1>}
                        />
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
