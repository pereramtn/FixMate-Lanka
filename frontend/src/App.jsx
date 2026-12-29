
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

// Authentication Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";

// Provider Pages
import ProviderApplication from "./pages/provider/ProviderApplication";

// Route Protection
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

                {/* ================= PUBLIC ROUTES ================= */}

                <Route
                    path="/"
                    element={<h1>FixMate Lanka</h1>}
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


                {/* ================= CUSTOMER ROUTES ================= */}

                <Route
                    element={
                        <ProtectedRoute allowedRoles={["customer"]} />
                    }
                >
                    <Route
                        path="/customer/dashboard"
                        element={<h1>Customer Dashboard</h1>}
                    />
                </Route>


                {/* ================= PROVIDER ROUTES ================= */}

                <Route
                    element={
                        <ProtectedRoute allowedRoles={["provider"]} />
                    }
                >
                    <Route
                        path="/provider/application"
                        element={<ProviderApplication />}
                    />

                    <Route
                        path="/provider/dashboard"
                        element={<h1>Provider Dashboard</h1>}
                    />
                </Route>


                {/* ================= ADMIN ROUTES ================= */}

                <Route
                    element={
                        <ProtectedRoute allowedRoles={["admin"]} />
                    }
                >
                    <Route
                        path="/admin/dashboard"
                        element={<h1>Admin Dashboard</h1>}
                    />
                </Route>


                {/* ================= 404 ROUTE ================= */}

                <Route
                    path="*"
                    element={<h1>404 - Page Not Found</h1>}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
