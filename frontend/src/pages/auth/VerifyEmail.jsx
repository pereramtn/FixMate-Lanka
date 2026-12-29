
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { FaEnvelope, FaArrowRight, FaRedoAlt } from "react-icons/fa";
import api from "../../services/api";
import "./VerifyEmail.css";

const VerifyEmail = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const [email, setEmail] = useState(
        location.state?.email || ""
    );

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const [countdown, setCountdown] = useState(60);
    const [timerStarted, setTimerStarted] = useState(false);

    const showAlert = (options) => {
        return Swal.fire({
            background: "#F8F5F1",
            color: "#24140F",
            confirmButtonColor: "#A65324",
            ...options
        });
    };

    const handleVerify = async (e) => {
        e.preventDefault();

        if (!email.trim()) {
            showAlert({
                icon: "warning",
                title: "Email Required",
                text: "Please enter your registered email address."
            });
            return;
        }

        if (!/^\d{6}$/.test(otp)) {
            showAlert({
                icon: "warning",
                title: "Invalid OTP",
                text: "Please enter a valid 6-digit OTP."
            });
            return;
        }

        try {
            setLoading(true);

            const response = await api.post(
                "/auth/verify-registration-otp",
                {
                    email: email.trim().toLowerCase(),
                    otp
                }
            );

            await showAlert({
                icon: "success",
                title: "Email Verified!",
                text: response.data.message ||
                    "Your email has been verified successfully."
            });

            navigate("/login", { replace: true });

        } catch (error) {
            showAlert({
                icon: "error",
                title: "Verification Failed",
                text: error.response?.data?.message ||
                    "Unable to verify OTP. Please try again."
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (!email.trim()) {
            showAlert({
                icon: "warning",
                title: "Email Required",
                text: "Please enter your registered email address."
            });
            return;
        }

        try {
            setResending(true);

            const response = await api.post(
                "/auth/resend-registration-otp",
                {
                    email: email.trim().toLowerCase()
                }
            );

            showAlert({
                icon: "success",
                title: "OTP Sent!",
                text: response.data.message
            });

            setCountdown(60);
            setTimerStarted(true);

            let remaining = 60;

            const interval = setInterval(() => {
                remaining -= 1;
                setCountdown(remaining);

                if (remaining <= 0) {
                    clearInterval(interval);
                    setTimerStarted(false);
                }
            }, 1000);

        } catch (error) {
            showAlert({
                icon: "error",
                title: "Unable to Resend",
                text: error.response?.data?.message ||
                    "Please try again later."
            });
        } finally {
            setResending(false);
        }
    };

    return (
        <div className="verify-page">
            <div className="verify-card">

                <div className="verify-icon">
                    <FaEnvelope />
                </div>

                <h2>Verify Your Email</h2>

                <p className="verify-description">
                    We've sent a 6-digit verification code
                    to your email address.
                </p>

                <form onSubmit={handleVerify}>

                    <label>Email Address</label>

                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your registered email"
                        required
                    />

                    <label>Verification Code</label>

                    <input
                        type="text"
                        value={otp}
                        onChange={(e) =>
                            setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="Enter 6-digit OTP"
                        maxLength="6"
                        inputMode="numeric"
                        required
                    />

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Verifying..." : "Verify Email"}
                        {!loading && <FaArrowRight />}
                    </button>

                </form>

                <div className="resend-section">
                    <p>Didn't receive the verification code?</p>

                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={resending || (timerStarted && countdown > 0)}
                    >
                        <FaRedoAlt />
                        {resending
                            ? "Sending..."
                            : timerStarted
                                ? `Resend in ${countdown}s`
                                : "Resend OTP"}
                    </button>
                </div>

                <Link to="/login" className="verify-back-link">
                    Back to Login
                </Link>

            </div>
        </div>
    );
};

export default VerifyEmail;
