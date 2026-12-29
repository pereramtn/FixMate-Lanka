
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaArrowRight,
    FaUserTie
} from "react-icons/fa";

import Swal from "sweetalert2";

import { useAuth } from "../../context/AuthContext";
import "./Register.css";
import logo from "../../assets/images/fixmate-logo.png";

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        role: "customer"
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

    // Validate form
    const validateForm = () => {
        const fullName = formData.fullName.trim().replace(/\s+/g, " ");
        const email = formData.email.trim().toLowerCase();
        const phone = formData.phone.trim();
        const password = formData.password;
        const confirmPassword = formData.confirmPassword;

        const nameRegex = /^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]{2,99}$/u;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        const phoneRegex = /^\+?[0-9\s-]+$/;

        if (!fullName) {
            showAlert({
                icon: "warning",
                title: "Full Name Required",
                text: "Please enter your full name."
            });
            return false;
        }

        if (
            fullName.length < 3 ||
            fullName.length > 100 ||
            !nameRegex.test(fullName)
        ) {
            showAlert({
                icon: "warning",
                title: "Invalid Full Name",
                text: "Please enter a valid full name."
            });
            return false;
        }

        if (!email || !emailRegex.test(email)) {
            showAlert({
                icon: "warning",
                title: "Invalid Email",
                text: "Please enter a valid email address."
            });
            return false;
        }

        const digitCount = phone.replace(/\D/g, "").length;

        if (
            !phone ||
            !phoneRegex.test(phone) ||
            digitCount < 9 ||
            digitCount > 15
        ) {
            showAlert({
                icon: "warning",
                title: "Invalid Phone Number",
                text: "Enter a valid contact number with 9 to 15 digits."
            });
            return false;
        }

        if (!password || password.length < 8) {
            showAlert({
                icon: "warning",
                title: "Weak Password",
                text: "Your password must contain at least 8 characters."
            });
            return false;
        }

        if (!/[A-Z]/.test(password)) {
            showAlert({
                icon: "warning",
                title: "Weak Password",
                text: "Include at least one uppercase letter."
            });
            return false;
        }

        if (!/[a-z]/.test(password)) {
            showAlert({
                icon: "warning",
                title: "Weak Password",
                text: "Include at least one lowercase letter."
            });
            return false;
        }

        if (!/[0-9]/.test(password)) {
            showAlert({
                icon: "warning",
                title: "Weak Password",
                text: "Include at least one number."
            });
            return false;
        }

        if (!confirmPassword) {
            showAlert({
                icon: "warning",
                title: "Confirm Your Password",
                text: "Please enter your password again."
            });
            return false;
        }

        if (password !== confirmPassword) {
            showAlert({
                icon: "error",
                title: "Passwords Do Not Match",
                text: "Your passwords must be the same."
            });
            return false;
        }

        if (!["customer", "provider"].includes(formData.role)) {
            showAlert({
                icon: "warning",
                title: "Invalid Account Type",
                text: "Please select a valid account type."
            });
            return false;
        }

        return true;
    };

    // Submit registration
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading || !validateForm()) return;

        const registrationData = {
            fullName: formData.fullName.trim().replace(/\s+/g, " "),
            email: formData.email.trim().toLowerCase(),
            phone: formData.phone.trim(),
            password: formData.password,
            role: formData.role
        };

        try {
            setLoading(true);

            const response = await register(registrationData);

            const registeredEmail =
                response.email || registrationData.email;

            const accountType =
                registrationData.role === "provider"
                    ? "Service Provider"
                    : "Customer";

            await showAlert({
                icon: "success",
                title: "Registration Successful!",
                html: `
                    <p>Your ${accountType} registration was submitted successfully.</p>
                    <p>Please check your email for the 6-digit verification code.</p>
                    <p><strong>${registeredEmail}</strong></p>
                `,
                confirmButtonText: "Verify Email",
                allowOutsideClick: false
            });

            navigate("/verify-email", {
                state: {
                    email: registeredEmail,
                    role: registrationData.role
                }
            });

        } catch (error) {
            const statusCode = error.response?.status;

            const errorMessage =
                error.response?.data?.errors?.[0]?.message ||
                error.response?.data?.message ||
                "Registration failed. Please try again.";

            // Existing pending registration
            if (statusCode === 409) {
                const email = registrationData.email;

                const result = await showAlert({
                    icon: "info",
                    title: "Registration Already Pending",
                    text: "A registration already exists for this email. Continue to email verification and request an OTP.",
                    confirmButtonText: "Verify Email",
                    showCancelButton: true,
                    cancelButtonText: "Close",
                    allowOutsideClick: false
                });

                if (result.isConfirmed) {
                    navigate("/verify-email", {
                        state: {
                            email,
                            role: registrationData.role
                        }
                    });
                }

                return;
            }

            showAlert({
                icon: "error",
                title: "Registration Failed",
                text: errorMessage,
                confirmButtonText: "Try Again"
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-container">

                {/* Brand Section */}
                <section className="register-brand-section">
                    <div className="register-brand-content">

                        <div className="register-logo">
                            <img src={logo} alt="FixMate Lanka Logo" />
                        </div>

                        <div className="register-brand-message">
                            <span>JOIN OUR COMMUNITY</span>

                            <h1>
                                Let's Make Your
                                <br />
                                Home <span>Better.</span>
                            </h1>

                            <p>
                                Connect with trusted local professionals
                                and enjoy reliable home services with
                                FixMate Lanka.
                            </p>
                        </div>

                        <div className="register-benefits">
                            <p>✓ Trusted Local Professionals</p>
                            <p>✓ Easy Online Service Booking</p>
                            <p>✓ Safe and Reliable Experience</p>
                        </div>

                        <div className="register-brand-footer">
                            © {new Date().getFullYear()} FixMate Lanka.
                            All rights reserved.
                        </div>

                    </div>
                </section>

                {/* Registration Form */}
                <section className="register-form-section">
                    <div className="register-form-wrapper">

                        <div className="register-heading">
                            <span>GET STARTED TODAY</span>
                            <h2>Create Your Account</h2>
                            <p>
                                Fill in your details to join FixMate Lanka.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} noValidate>

                            {/* Full Name */}
                            <div className="register-form-group">
                                <label htmlFor="fullName">Full Name</label>

                                <div className="register-input-wrapper">
                                    <FaUser />

                                    <input
                                        id="fullName"
                                        type="text"
                                        name="fullName"
                                        placeholder="Enter your full name"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        autoComplete="name"
                                        maxLength={100}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div className="register-form-group">
                                <label htmlFor="email">Email Address</label>

                                <div className="register-input-wrapper">
                                    <FaEnvelope />

                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        autoComplete="email"
                                        maxLength={254}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Phone */}
                            <div className="register-form-group">
                                <label htmlFor="phone">Contact Number</label>

                                <div className="register-input-wrapper">
                                    <FaPhone />

                                    <input
                                        id="phone"
                                        type="tel"
                                        name="phone"
                                        placeholder="Enter your phone number"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        autoComplete="tel"
                                        maxLength={20}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Account Type */}
                            <div className="register-form-group">
                                <label>Account Type</label>

                                <div className="register-role-options">

                                    <label
                                        className={`register-role-card ${
                                            formData.role === "customer"
                                                ? "selected"
                                                : ""
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="role"
                                            value="customer"
                                            checked={formData.role === "customer"}
                                            onChange={handleChange}
                                        />

                                        <FaUser />
                                        <span>Customer</span>
                                    </label>

                                    <label
                                        className={`register-role-card ${
                                            formData.role === "provider"
                                                ? "selected"
                                                : ""
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="role"
                                            value="provider"
                                            checked={formData.role === "provider"}
                                            onChange={handleChange}
                                        />

                                        <FaUserTie />
                                        <span>Service Provider</span>
                                    </label>

                                </div>
                            </div>

                            {/* Password */}
                            <div className="register-form-group">
                                <label htmlFor="password">Password</label>

                                <div className="register-input-wrapper">
                                    <FaLock />

                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Create a password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        minLength={8}
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="register-password-toggle"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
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

                                <small className="register-field-hint">
                                    At least 8 characters, including uppercase,
                                    lowercase and a number.
                                </small>
                            </div>

                            {/* Confirm Password */}
                            <div className="register-form-group">
                                <label htmlFor="confirmPassword">
                                    Confirm Password
                                </label>

                                <div className="register-input-wrapper">
                                    <FaLock />

                                    <input
                                        id="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        name="confirmPassword"
                                        placeholder="Confirm your password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="register-password-toggle"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                !showConfirmPassword
                                            )
                                        }
                                        aria-label={
                                            showConfirmPassword
                                                ? "Hide confirm password"
                                                : "Show confirm password"
                                        }
                                    >
                                        {showConfirmPassword
                                            ? <FaEyeSlash />
                                            : <FaEye />
                                        }
                                    </button>
                                </div>
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                className="register-submit-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span
                                            className="spinner-border spinner-border-sm"
                                            role="status"
                                            aria-hidden="true"
                                        />
                                        Creating Account...
                                    </>
                                ) : (
                                    <>
                                        Create Account
                                        <FaArrowRight />
                                    </>
                                )}
                            </button>

                        </form>

                        {/* Login Link */}
                        <div className="register-login-link">
                            <p>Already have an account?</p>
                            <Link to="/login">Login to Account</Link>
                        </div>

                    </div>
                </section>

            </div>
        </div>
    );
};

export default Register;
