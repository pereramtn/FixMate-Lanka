
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Home from "./pages/public/Home";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";

import ProviderApplication from "./pages/provider/ProviderApplication";
import ProviderApplicationPending from "./pages/provider/ProviderApplicationPending";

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

                {/* Public Routes */}

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/verify-email"
                    element={<VerifyEmail />}
                />


                {/* Customer Routes */}

                <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
                    <Route
                        path="/customer/dashboard"
                        element={<h1>Customer Dashboard</h1>}
                    />
                </Route>


                {/* Provider Routes */}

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

                <Route
                    element={
                        <ProtectedRoute
                            allowedRoles={["provider"]}
                            requireApprovedProvider={true}
                        />
                    }
                >
                    <Route
                        path="/provider/dashboard"
                        element={<h1>Provider Dashboard</h1>}
                    />
                </Route>


                {/* Admin Routes */}

                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                    <Route
                        path="/admin/dashboard"
                        element={<h1>Admin Dashboard</h1>}
                    />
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
