
import { useEffect, useState } from "react";
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaCamera,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaSave,
    FaKey
} from "react-icons/fa";

import Swal from "sweetalert2";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import "./ProviderProfile.css";

const ProviderProfile = () => {
    const { user, token } = useAuth();

    const [profile, setProfile] = useState({
        fullName: "",
        email: "",
        phone: ""
    });

    const [profilePhoto, setProfilePhoto] = useState("");
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState("");

    const [savingProfile, setSavingProfile] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    // Load provider details
    useEffect(() => {
        if (user) {
            setProfile({
                fullName: user.fullName || "",
                email: user.email || "",
                phone: user.phone || ""
            });
        }
    }, [user]);

    // Load profile photo using authenticated request
    useEffect(() => {
        let objectUrl;

        const loadProfilePhoto = async () => {
            try {
                const response = await api.get(
                    "/providers/me/profile-photo",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        responseType: "blob"
                    }
                );

                objectUrl = URL.createObjectURL(response.data);
                setProfilePhoto(objectUrl);

            } catch (error) {
                if (error.response?.status !== 404) {
                    console.error(
                        "Unable to load profile photo:",
                        error
                    );
                }
            }
        };

        if (token) {
            loadProfilePhoto();
        }

        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [token]);

    // Handle personal details
    const handleProfileChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    // Update personal details
    const handleProfileSubmit = async (e) => {
        e.preventDefault();

        try {
            setSavingProfile(true);

            await api.patch(
                "/providers/me",
                {
                    fullName: profile.fullName,
                    phone: profile.phone
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await Swal.fire({
                icon: "success",
                title: "Profile Updated!",
                text: "Your personal details have been updated successfully.",
                confirmButtonColor: "#A65324"
            });

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Update Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to update your profile."
            });
        } finally {
            setSavingProfile(false);
        }
    };

    // Select new profile photo
    const handlePhotoSelect = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Image",
                text: "Please select a JPG, PNG or WEBP image."
            });

            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            Swal.fire({
                icon: "warning",
                title: "Image Too Large",
                text: "Profile photo must be smaller than 5MB."
            });

            e.target.value = "";
            return;
        }

        setSelectedPhoto(file);

        const previewUrl = URL.createObjectURL(file);
        setPhotoPreview((previous) => {
            if (previous) URL.revokeObjectURL(previous);
            return previewUrl;
        });
    };

    // Upload profile photo
    const handlePhotoUpload = async () => {
        if (!selectedPhoto) {
            Swal.fire({
                icon: "info",
                title: "Select a Photo",
                text: "Please select a profile photo first."
            });
            return;
        }

        try {
            setUploadingPhoto(true);

            const formData = new FormData();
            formData.append("profilePhoto", selectedPhoto);

            await api.patch(
                "/providers/profile-photo",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Reload latest photo
            const response = await api.get(
                "/providers/me/profile-photo",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    responseType: "blob"
                }
            );

            const newPhotoUrl = URL.createObjectURL(response.data);

            setProfilePhoto((previous) => {
                if (previous) URL.revokeObjectURL(previous);
                return newPhotoUrl;
            });

            setSelectedPhoto(null);

            setPhotoPreview((previous) => {
                if (previous) URL.revokeObjectURL(previous);
                return "";
            });

            Swal.fire({
                icon: "success",
                title: "Photo Updated!",
                text: "Your profile photo has been updated successfully.",
                confirmButtonColor: "#A65324"
            });

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Upload Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to upload your profile photo."
            });
        } finally {
            setUploadingPhoto(false);
        }
    };

    // Handle password fields
    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        });
    };

    // Change password
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (
            passwordData.newPassword !==
            passwordData.confirmPassword
        ) {
            Swal.fire({
                icon: "warning",
                title: "Password Mismatch",
                text: "New password and confirmation do not match."
            });
            return;
        }

        try {
            setChangingPassword(true);

            const response = await api.patch(
                "/auth/change-password",
                passwordData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            Swal.fire({
                icon: "success",
                title: "Password Changed!",
                text:
                    response.data.message ||
                    "Your password has been changed successfully.",
                confirmButtonColor: "#A65324"
            });

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Password Change Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to change your password."
            });
        } finally {
            setChangingPassword(false);
        }
    };

    return (
        <div className="provider-profile-page">

            <div className="provider-profile-heading">
                <div>
                    <h2>My Profile</h2>
                    <p>Manage your personal information and account settings.</p>
                </div>
            </div>

            {/* PROFILE PHOTO */}
            <section className="profile-section-card">

                <div className="profile-section-heading">
                    <div className="profile-heading-icon">
                        <FaCamera />
                    </div>

                    <div>
                        <h4>Profile Photo</h4>
                        <p>Manage your profile picture.</p>
                    </div>
                </div>

                <div className="profile-photo-content">

                    <div className="profile-photo-preview">
                        {photoPreview || profilePhoto ? (
                            <img
                                src={photoPreview || profilePhoto}
                                alt="Provider Profile"
                            />
                        ) : (
                            <FaUser />
                        )}
                    </div>

                    <div className="profile-photo-actions">
                        <label
                            htmlFor="providerProfilePhoto"
                            className="choose-photo-btn"
                        >
                            <FaCamera />
                            Choose Photo
                        </label>

                        <input
                            type="file"
                            id="providerProfilePhoto"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoSelect}
                            hidden
                        />

                        <p>JPG, PNG or WEBP. Maximum 5MB.</p>

                        {selectedPhoto && (
                            <button
                                type="button"
                                className="upload-photo-btn"
                                onClick={handlePhotoUpload}
                                disabled={uploadingPhoto}
                            >
                                <FaSave />
                                {uploadingPhoto
                                    ? "Uploading..."
                                    : "Save Photo"}
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* PERSONAL INFORMATION */}
            <section className="profile-section-card">

                <div className="profile-section-heading">
                    <div className="profile-heading-icon">
                        <FaUser />
                    </div>

                    <div>
                        <h4>Personal Information</h4>
                        <p>Update your basic account details.</p>
                    </div>
                </div>

                <form onSubmit={handleProfileSubmit}>

                    <div className="profile-form-grid">

                        <div className="profile-form-group">
                            <label>Full Name</label>

                            <div className="profile-input-wrapper">
                                <FaUser />

                                <input
                                    type="text"
                                    name="fullName"
                                    value={profile.fullName}
                                    onChange={handleProfileChange}
                                    required
                                    minLength={3}
                                />
                            </div>
                        </div>

                        <div className="profile-form-group">
                            <label>Email Address</label>

                            <div className="profile-input-wrapper disabled-input">
                                <FaEnvelope />

                                <input
                                    type="email"
                                    value={profile.email}
                                    disabled
                                />
                            </div>

                            <small>Email address cannot be changed here.</small>
                        </div>

                        <div className="profile-form-group">
                            <label>Contact Number</label>

                            <div className="profile-input-wrapper">
                                <FaPhone />

                                <input
                                    type="tel"
                                    name="phone"
                                    value={profile.phone}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="profile-save-btn"
                        disabled={savingProfile}
                    >
                        <FaSave />
                        {savingProfile
                            ? "Saving..."
                            : "Save Changes"}
                    </button>

                </form>
            </section>

            {/* CHANGE PASSWORD */}
            <section className="profile-section-card">

                <div className="profile-section-heading">
                    <div className="profile-heading-icon">
                        <FaLock />
                    </div>

                    <div>
                        <h4>Change Password</h4>
                        <p>Keep your account secure with a strong password.</p>
                    </div>
                </div>

                <form onSubmit={handlePasswordSubmit}>

                    <div className="profile-form-grid">

                        <div className="profile-form-group">
                            <label>Current Password</label>

                            <div className="profile-input-wrapper">
                                <FaLock />

                                <input
                                    type={
                                        showCurrentPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="currentPassword"
                                    value={passwordData.currentPassword}
                                    onChange={handlePasswordChange}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowCurrentPassword(!showCurrentPassword)
                                    }
                                >
                                    {showCurrentPassword
                                        ? <FaEyeSlash />
                                        : <FaEye />}
                                </button>
                            </div>
                        </div>

                        <div className="profile-form-group">
                            <label>New Password</label>

                            <div className="profile-input-wrapper">
                                <FaKey />

                                <input
                                    type={
                                        showNewPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="newPassword"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    minLength={8}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowNewPassword(!showNewPassword)
                                    }
                                >
                                    {showNewPassword
                                        ? <FaEyeSlash />
                                        : <FaEye />}
                                </button>
                            </div>
                        </div>

                        <div className="profile-form-group">
                            <label>Confirm New Password</label>

                            <div className="profile-input-wrapper">
                                <FaLock />

                                <input
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="confirmPassword"
                                    value={passwordData.confirmPassword}
                                    onChange={handlePasswordChange}
                                    minLength={8}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                >
                                    {showConfirmPassword
                                        ? <FaEyeSlash />
                                        : <FaEye />}
                                </button>
                            </div>
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="profile-save-btn"
                        disabled={changingPassword}
                    >
                        <FaLock />
                        {changingPassword
                            ? "Changing..."
                            : "Change Password"}
                    </button>

                </form>
            </section>

        </div>
    );
};

export default ProviderProfile;
