
import { useEffect, useState } from "react";

import {
    FaUserCircle,
    FaEnvelope,
    FaPhone,
    FaUserShield,
    FaEdit,
    FaSave,
    FaTimes,
    FaCheckCircle,
    FaLock,
    FaKey
} from "react-icons/fa";

import Swal from "sweetalert2";

import api from "../../services/api";
import "./AdminProfile.css";

const AdminProfile = () => {
    const [user, setUser] = useState(null);

    const [formData, setFormData] = useState({
        fullName: "",
        phone: ""
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");

    // Fetch Admin Profile
    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/auth/me");
            const profile = response.data.user;

            setUser(profile);

            setFormData({
                fullName: profile.fullName || "",
                phone: profile.phone || ""
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load admin profile."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // Personal Information Input Change
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Password Input Change
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;

        setPasswordData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Update Admin Profile
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.fullName.trim() || !formData.phone.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Required Fields",
                text: "Please fill in all required fields.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        try {
            setSaving(true);

            const response = await api.patch(
                "/auth/admin-profile",
                {
                    fullName: formData.fullName.trim(),
                    phone: formData.phone.trim()
                }
            );

            const updatedUser = response.data.user;

            setUser((previous) => ({
                ...previous,
                ...updatedUser
            }));

            setFormData({
                fullName: updatedUser.fullName,
                phone: updatedUser.phone
            });

            setEditing(false);

            await Swal.fire({
                icon: "success",
                title: "Profile Updated!",
                text: "Your profile details have been updated successfully.",
                confirmButtonColor: "#A65324"
            });

        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Update Failed",
                text:
                    err.response?.data?.message ||
                    "Unable to update your profile.",
                confirmButtonColor: "#A65324"
            });
        } finally {
            setSaving(false);
        }
    };

    // Cancel Profile Editing
    const handleCancel = () => {
        setFormData({
            fullName: user.fullName || "",
            phone: user.phone || ""
        });

        setEditing(false);
    };

    // Change Admin Password
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = passwordData;

        if (!currentPassword || !newPassword || !confirmPassword) {
            Swal.fire({
                icon: "warning",
                title: "Required Fields",
                text: "Please complete all password fields.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        if (newPassword.length < 8) {
            Swal.fire({
                icon: "warning",
                title: "Weak Password",
                text: "New password must contain at least 8 characters.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        if (
            !/[A-Z]/.test(newPassword) ||
            !/[a-z]/.test(newPassword) ||
            !/[0-9]/.test(newPassword)
        ) {
            Swal.fire({
                icon: "warning",
                title: "Password Requirements",
                text: "Password must contain uppercase, lowercase and a number.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            Swal.fire({
                icon: "warning",
                title: "Password Mismatch",
                text: "New password and confirmation do not match.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        if (currentPassword === newPassword) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Password",
                text: "New password must be different from current password.",
                confirmButtonColor: "#A65324"
            });
            return;
        }

        try {
            setChangingPassword(true);

            const response = await api.patch(
                "/auth/change-password",
                {
                    currentPassword,
                    newPassword,
                    confirmPassword
                }
            );

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            await Swal.fire({
                icon: "success",
                title: "Password Changed!",
                text:
                    response.data.message ||
                    "Your password has been changed successfully.",
                confirmButtonColor: "#A65324"
            });

        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Password Change Failed",
                text:
                    err.response?.data?.message ||
                    "Unable to change your password.",
                confirmButtonColor: "#A65324"
            });
        } finally {
            setChangingPassword(false);
        }
    };

    if (loading) {
        return (
            <div className="admin-profile-loading">
                <div className="admin-profile-spinner"></div>
                <p>Loading your profile...</p>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="admin-profile-error">
                <FaUserShield />

                <h3>Unable to Load Profile</h3>

                <p>{error || "Profile information not available."}</p>

                <button onClick={fetchProfile}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="admin-profile-page">

            {/* Page Header */}
            <div className="admin-profile-header">
                <div>
                    <span className="admin-profile-eyebrow">
                        ACCOUNT SETTINGS
                    </span>

                    <h2>My Profile</h2>

                    <p>
                        View and manage your administrator account details.
                    </p>
                </div>
            </div>

            {/* Profile Main Card */}
            <div className="admin-profile-container">

                {/* Profile Banner */}
                <div className="admin-profile-banner">
                    <div className="admin-profile-avatar">
                        <FaUserCircle />
                    </div>

                    <div className="admin-profile-banner-info">
                        <h3>{user.fullName}</h3>

                        <span>
                            <FaUserShield />
                            Administrator
                        </span>

                        <div className="admin-profile-status">
                            <FaCheckCircle />
                            {user.accountStatus || "Active"}
                        </div>
                    </div>
                </div>

                {/* Profile Information */}
                <div className="admin-profile-content">

                    <div className="admin-profile-section-heading">
                        <div>
                            <h3>Personal Information</h3>

                            <p>
                                Update your personal account information.
                            </p>
                        </div>

                        {!editing && (
                            <button
                                type="button"
                                className="admin-profile-edit-btn"
                                onClick={() => setEditing(true)}
                            >
                                <FaEdit />
                                Edit Profile
                            </button>
                        )}
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="admin-profile-form-grid">

                            {/* Full Name */}
                            <div className="admin-profile-field">
                                <label htmlFor="fullName">
                                    <FaUserCircle />
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    id="fullName"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    minLength={3}
                                    maxLength={100}
                                    disabled={!editing}
                                    required
                                />
                            </div>

                            {/* Email */}
                            <div className="admin-profile-field">
                                <label htmlFor="email">
                                    <FaEnvelope />
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    id="email"
                                    value={user.email || ""}
                                    disabled
                                />

                                <small>
                                    Email address cannot be changed here.
                                </small>
                            </div>

                            {/* Phone */}
                            <div className="admin-profile-field">
                                <label htmlFor="phone">
                                    <FaPhone />
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                    maxLength={20}
                                    disabled={!editing}
                                    required
                                />
                            </div>

                            {/* Role */}
                            <div className="admin-profile-field">
                                <label>
                                    <FaUserShield />
                                    Account Role
                                </label>

                                <input
                                    type="text"
                                    value="Administrator"
                                    disabled
                                />
                            </div>

                        </div>

                        {/* Profile Form Actions */}
                        {editing && (
                            <div className="admin-profile-form-actions">

                                <button
                                    type="button"
                                    className="admin-profile-cancel-btn"
                                    onClick={handleCancel}
                                    disabled={saving}
                                >
                                    <FaTimes />
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-profile-save-btn"
                                    disabled={saving}
                                >
                                    <FaSave />

                                    {saving
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>

                            </div>
                        )}

                    </form>

                    {/* Account Information */}
                    <div className="admin-profile-account-info">

                        <div className="admin-profile-section-heading">
                            <div>
                                <h3>Account Information</h3>

                                <p>
                                    Your administrator account status.
                                </p>
                            </div>
                        </div>

                        <div className="admin-profile-info-grid">

                            <div className="admin-profile-info-item">
                                <span>Account Status</span>

                                <strong className="profile-active-status">
                                    <FaCheckCircle />
                                    {user.accountStatus || "Active"}
                                </strong>
                            </div>

                            <div className="admin-profile-info-item">
                                <span>Email Verification</span>

                                <strong>
                                    {user.isEmailVerified
                                        ? "Verified"
                                        : "Not Verified"}
                                </strong>
                            </div>

                            <div className="admin-profile-info-item">
                                <span>Account Role</span>

                                <strong>Admin</strong>
                            </div>

                            <div className="admin-profile-info-item">
                                <span>Account ID</span>

                                <strong className="profile-id">
                                    {user.id}
                                </strong>
                            </div>

                        </div>
                    </div>

                </div>
            </div>

            {/* Change Password Card */}
            <div className="admin-profile-password-container">

                <div className="admin-profile-password-header">
                    <div className="admin-profile-password-icon">
                        <FaLock />
                    </div>

                    <div>
                        <h3>Change Password</h3>

                        <p>
                            Update your password to keep your account secure.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handlePasswordSubmit}
                    className="admin-profile-password-form"
                >

                    <div className="admin-profile-password-grid">

                        {/* Current Password */}
                        <div className="admin-profile-field">
                            <label htmlFor="currentPassword">
                                <FaKey />
                                Current Password
                            </label>

                            <input
                                type="password"
                                id="currentPassword"
                                name="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                                placeholder="Enter current password"
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        {/* New Password */}
                        <div className="admin-profile-field">
                            <label htmlFor="newPassword">
                                <FaLock />
                                New Password
                            </label>

                            <input
                                type="password"
                                id="newPassword"
                                name="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                placeholder="Enter new password"
                                minLength={8}
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        {/* Confirm Password */}
                        <div className="admin-profile-field">
                            <label htmlFor="confirmPassword">
                                <FaLock />
                                Confirm New Password
                            </label>

                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                placeholder="Re-enter new password"
                                minLength={8}
                                autoComplete="new-password"
                                required
                            />
                        </div>

                    </div>

                    <div className="admin-profile-password-hint">
                        <FaCheckCircle />

                        <span>
                            Use at least 8 characters with uppercase,
                            lowercase letters and a number.
                        </span>
                    </div>

                    <div className="admin-profile-form-actions">
                        <button
                            type="submit"
                            className="admin-profile-save-btn"
                            disabled={changingPassword}
                        >
                            <FaLock />

                            {changingPassword
                                ? "Changing Password..."
                                : "Change Password"}
                        </button>
                    </div>

                </form>
            </div>

            {/* Security Note */}
            <div className="admin-profile-security-note">
                <FaUserShield />

                <div>
                    <strong>Account Security</strong>

                    <p>
                        Keep your contact information up to date.
                        Never share your administrator login credentials.
                    </p>
                </div>
            </div>

        </div>
    );
};

export default AdminProfile;
