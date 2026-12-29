
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    FaEnvelope,
    FaLock,
    FaArrowRight,
    FaEye,
    FaEyeSlash,
    FaShieldAlt,
    FaTools,
    FaCheckCircle
} from "react-icons/fa";

import Swal from "sweetalert2";

import { useAuth } from "../../context/AuthContext";
import redirectByRole from "../../utils/redirectByRole";

import logo from "../../assets/images/fixmate-logo.png";
import "./Login.css";

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // SweetAlert theme
    const showAlert = (options) => {
        return Swal.fire({
            background: "#F8F5F1",
            color: "#24140F",
            confirmButtonColor: "#A65324",
            cancelButtonColor: "#81746D",
            buttonsStyling: true,
            customClass: {
                popup: "fixmate-swal-popup",
                title: "fixmate-swal-title",
                htmlContainer: "fixmate-swal-content",
                confirmButton: "fixmate-swal-confirm"
            },
            ...options
        });
    };

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Validate login form
    const validateForm = () => {
        const email = formData.email.trim().toLowerCase();
        const password = formData.password;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (!email) {
            showAlert({
                icon: "warning",
                title: "Email Required",
                text: "Please enter your email address."
            });

            return false;
        }

        if (!emailRegex.test(email)) {
            showAlert({
                icon: "warning",
                title: "Invalid Email",
                text: "Please enter a valid email address."
            });

            return false;
        }

        if (!password) {
            showAlert({
                icon: "warning",
                title: "Password Required",
                text: "Please enter your password."
            });

            return false;
        }

        return true;
    };

    // Handle login
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        if (!validateForm()) return;

        try {
            setLoading(true);

            const user = await login(
                formData.email.trim().toLowerCase(),
                formData.password
            );

            await showAlert({
                icon: "success",
                title: "Login Successful!",
                text: `Welcome back, ${user.fullName || "User"}!`,
                confirmButtonText: "Continue",
                allowOutsideClick: false
            });

            // Redirect according to user role and provider status
            const destination = redirectByRole(
                user.role,
                user.providerVerificationStatus
            );

            navigate(destination, {
                replace: true
            });

        } catch (error) {
            const errorMessage =
                error.response?.data?.errors?.[0]?.message ||
                error.response?.data?.message ||
                "Login failed. Please check your details and try again.";

            showAlert({
                icon: "error",
                title: "Login Failed",
                text: errorMessage,
                confirmButtonText: "Try Again"
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-container">

                {/* BRAND SECTION */}
                <section className="login-brand-section">

                    <div className="login-brand-content">

                        <Link to="/" className="login-logo">
                            <img
                                src={logo}
                                alt="FixMate Lanka Logo"
                            />
                        </Link>

                        {/* Brand Message */}
                        <div className="login-brand-message">

                            <span>YOUR HOME SERVICE PARTNER</span>

                            <h1>
                                Your Home.
                                <br />
                                Our <span>Expertise.</span>
                            </h1>

                            <p>
                                Find trusted local professionals and
                                get reliable home services whenever
                                you need them.
                            </p>

                        </div>

                        {/* Benefits */}
                        <div className="login-brand-benefits">

                            <div className="login-benefit-item">

                                <div className="login-benefit-icon">
                                    <FaShieldAlt />
                                </div>

                                <div>
                                    <h6>Trusted Professionals</h6>
                                    <p>
                                        Connect with reliable service providers.
                                    </p>
                                </div>

                            </div>

                            <div className="login-benefit-item">

                                <div className="login-benefit-icon">
                                    <FaTools />
                                </div>

                                <div>
                                    <h6>Quality Home Services</h6>
                                    <p>
                                        Find experts for your everyday needs.
                                    </p>
                                </div>

                            </div>

                            <div className="login-benefit-item">

                                <div className="login-benefit-icon">
                                    <FaCheckCircle />
                                </div>

                                <div>
                                    <h6>Simple & Convenient</h6>
                                    <p>
                                        Book services with confidence.
                                    </p>
                                </div>

                            </div>

                        </div>

                        {/* Footer */}
                        <div className="login-brand-footer">
                            © {new Date().getFullYear()} FixMate Lanka.
                            All rights reserved.
                        </div>

                    </div>

                </section>

                {/* LOGIN FORM SECTION */}
                <section className="login-form-section">

                    <div className="login-form-wrapper">

                        <div className="login-heading">

                            <span>WELCOME BACK</span>

                            <h2>Login to Your Account</h2>

                            <p>
                                Enter your details to access your
                                FixMate Lanka account.
                            </p>

                        </div>

                        <form onSubmit={handleSubmit} noValidate>

                            {/* EMAIL */}
                            <div className="login-form-group">

                                <label htmlFor="loginEmail">
                                    Email Address
                                </label>

                                <div className="login-input-wrapper">

                                    <FaEnvelope />

                                    <input
                                        id="loginEmail"
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email address"
                                        value={formData.email}
                                        onChange={handleChange}
                                        autoComplete="email"
                                        maxLength={254}
                                        required
                                    />

                                </div>

                            </div>

                            {/* PASSWORD */}
                            <div className="login-form-group">

                                <label htmlFor="loginPassword">
                                    Password
                                </label>

                                <div className="login-input-wrapper">

                                    <FaLock />

                                    <input
                                        id="loginPassword"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="login-password-toggle"
                                        onClick={() =>
                                            setShowPassword((previous) => !previous)
                                        }
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword
                                            ? <FaEyeSlash />
                                            : <FaEye />
                                        }
                                    </button>

                                </div>

                            </div>

                            {/* LOGIN BUTTON */}
                            <button
                                type="submit"
                                className="login-submit-btn"
                                disabled={loading}
                            >

                                {loading ? (
                                    <>
                                        <span
                                            className="spinner-border spinner-border-sm"
                                            role="status"
                                            aria-hidden="true"
                                        />
                                        Logging in...
                                    </>
                                ) : (
                                    <>
                                        Login to Account
                                        <FaArrowRight />
                                    </>
                                )}

                            </button>

                        </form>

                        {/* Register Link */}
                        <div className="login-register-section">

                            <span>NEW TO FIXMATE LANKA?</span>

                            <h4>Don't have an account yet?</h4>

                            <Link to="/register">
                                Create an Account
                                <FaArrowRight />
                            </Link>

                        </div>

                        {/* Security Note */}
                        <div className="login-security-note">

                            <FaShieldAlt />

                            <span>
                                Your account information is protected
                                and secure.
                            </span>

                        </div>

                    </div>

                </section>

            </div>

        </div>
    );
};

export default Login;
