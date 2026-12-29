
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaUser,
    FaIdCard,
    FaMapMarkerAlt,
    FaGraduationCap,
    FaTools,
    FaBriefcase,
    FaFileUpload,
    FaArrowRight,
    FaPlus,
    FaTrash
} from "react-icons/fa";

import Swal from "sweetalert2";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import "./ProviderApplication.css";

const ProviderApplication = () => {
    const { user, token } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: user?.fullName || "",
        nicNumber: "",
        phone: user?.phone || "",
        additionalPhone: "",
        address: "",
        city: "",
        district: "",
        qualifications: "",
        skills: [],
        experienceYears: "",
        workingAreas: [],
        description: ""
    });

    const [skillInput, setSkillInput] = useState("");
    const [areaInput, setAreaInput] = useState("");

    const [files, setFiles] = useState({
        nicFront: null,
        nicBack: null,
        certificates: [],
        profilePhoto: null
    });

    const [loading, setLoading] = useState(false);

    const districts = [
        "Ampara", "Anuradhapura", "Badulla", "Batticaloa",
        "Colombo", "Galle", "Gampaha", "Hambantota",
        "Jaffna", "Kalutara", "Kandy", "Kegalle",
        "Kilinochchi", "Kurunegala", "Mannar", "Matale",
        "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya",
        "Polonnaruwa", "Puttalam", "Ratnapura",
        "Trincomalee", "Vavuniya"
    ];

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
                confirmButton: "fixmate-swal-confirm",
                cancelButton: "fixmate-swal-cancel"
            },
            ...options
        });
    };

    // Display validation error
    const showValidationError = (message) => {
        showAlert({
            icon: "warning",
            title: "Check Your Information",
            text: message,
            confirmButtonText: "OK"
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

    // File validation
    const validateFile = (file, allowedTypes, maxSizeMB) => {
        if (!allowedTypes.includes(file.type)) {
            return "Invalid file format.";
        }

        if (file.size > maxSizeMB * 1024 * 1024) {
            return `File size must not exceed ${maxSizeMB} MB.`;
        }

        return null;
    };

    // Handle document uploads
    const handleFileChange = (e, field) => {
        const selectedFiles = Array.from(e.target.files || []);

        if (selectedFiles.length === 0) return;

        const imageTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        const certificateTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (field === "certificates") {
            const combinedFiles = [
                ...files.certificates,
                ...selectedFiles
            ];

            if (combinedFiles.length > 5) {
                showValidationError(
                    "You can upload a maximum of 5 certificates."
                );
                e.target.value = "";
                return;
            }

            for (const file of selectedFiles) {
                const error = validateFile(
                    file,
                    certificateTypes,
                    10
                );

                if (error) {
                    showValidationError(
                        `${file.name}: ${error} Accepted formats: PDF, JPG and PNG.`
                    );
                    e.target.value = "";
                    return;
                }
            }

            setFiles((previous) => ({
                ...previous,
                certificates: combinedFiles
            }));

        } else {
            const error = validateFile(
                selectedFiles[0],
                imageTypes,
                5
            );

            if (error) {
                showValidationError(
                    `${selectedFiles[0].name}: ${error} Accepted formats: JPG, PNG and WEBP.`
                );
                e.target.value = "";
                return;
            }

            setFiles((previous) => ({
                ...previous,
                [field]: selectedFiles[0]
            }));
        }

        e.target.value = "";
    };

    // Add professional skill
    const addSkill = () => {
        const skill = skillInput.trim();

        if (!skill) {
            showValidationError("Please enter a professional skill.");
            return;
        }

        if (skill.length < 2 || skill.length > 60) {
            showValidationError(
                "Skill must contain between 2 and 60 characters."
            );
            return;
        }

        if (
            formData.skills.some(
                (item) => item.toLowerCase() === skill.toLowerCase()
            )
        ) {
            showValidationError("This skill has already been added.");
            return;
        }

        setFormData((previous) => ({
            ...previous,
            skills: [...previous.skills, skill]
        }));

        setSkillInput("");
    };

    // Remove skill
    const removeSkill = (skill) => {
        setFormData((previous) => ({
            ...previous,
            skills: previous.skills.filter(
                (item) => item !== skill
            )
        }));
    };

    // Add working area
    const addWorkingArea = () => {
        const area = areaInput.trim();

        if (!area) {
            showValidationError("Please enter a working area.");
            return;
        }

        if (area.length < 2 || area.length > 80) {
            showValidationError(
                "Working area must contain between 2 and 80 characters."
            );
            return;
        }

        if (
            formData.workingAreas.some(
                (item) => item.toLowerCase() === area.toLowerCase()
            )
        ) {
            showValidationError(
                "This working area has already been added."
            );
            return;
        }

        setFormData((previous) => ({
            ...previous,
            workingAreas: [...previous.workingAreas, area]
        }));

        setAreaInput("");
    };

    // Remove working area
    const removeWorkingArea = (area) => {
        setFormData((previous) => ({
            ...previous,
            workingAreas: previous.workingAreas.filter(
                (item) => item !== area
            )
        }));
    };

    // Remove certificate
    const removeCertificate = (index) => {
        setFiles((previous) => ({
            ...previous,
            certificates: previous.certificates.filter(
                (_, i) => i !== index
            )
        }));
    };

    // Validate phone number
    const isValidPhone = (phone) => {
        const normalized = phone.replace(/[\s-]/g, "");
        return /^\+?[0-9]{9,15}$/.test(normalized);
    };

    // Validate NIC number
    const isValidNIC = (nic) => {
        const normalized = nic.trim().toUpperCase();

        const oldNIC = /^[0-9]{9}[VX]$/;
        const newNIC = /^[0-9]{12}$/;

        return oldNIC.test(normalized) || newNIC.test(normalized);
    };

    // Validate complete application
    const validateForm = () => {
        if (!formData.fullName.trim()) {
            showValidationError("Your registered full name is missing.");
            return false;
        }

        if (!formData.phone.trim() || !isValidPhone(formData.phone)) {
            showValidationError(
                "Your registered contact number is invalid. Please check your account details."
            );
            return false;
        }

        if (!formData.nicNumber.trim() || !isValidNIC(formData.nicNumber)) {
            showValidationError(
                "Please enter a valid Sri Lankan NIC number (9 digits with V/X or 12 digits)."
            );
            return false;
        }

        if (formData.additionalPhone.trim()) {
            if (!isValidPhone(formData.additionalPhone)) {
                showValidationError(
                    "Please enter a valid additional contact number."
                );
                return false;
            }

            if (
                formData.additionalPhone.replace(/[\s-]/g, "") ===
                formData.phone.replace(/[\s-]/g, "")
            ) {
                showValidationError(
                    "Additional contact number must be different from your registered number."
                );
                return false;
            }
        }

        if (formData.address.trim().length < 10) {
            showValidationError(
                "Please enter a complete residential address."
            );
            return false;
        }

        if (!formData.city.trim()) {
            showValidationError("Please enter your city or town.");
            return false;
        }

        if (!formData.district) {
            showValidationError("Please select your district.");
            return false;
        }

        if (!formData.qualifications.trim()) {
            showValidationError(
                "Please enter your qualifications or professional training."
            );
            return false;
        }

        if (formData.skills.length === 0) {
            showValidationError(
                "Please add at least one professional skill."
            );
            return false;
        }

        if (
            formData.experienceYears === "" ||
            !Number.isInteger(Number(formData.experienceYears)) ||
            Number(formData.experienceYears) < 0 ||
            Number(formData.experienceYears) > 10
        ) {
            showValidationError("Please select a valid experience level.");
            return false;
        }

        if (formData.workingAreas.length === 0) {
            showValidationError(
                "Please add at least one service working area."
            );
            return false;
        }

        if (!files.nicFront || !files.nicBack || !files.profilePhoto) {
            showValidationError(
                "Please upload your NIC front, NIC back and profile photo."
            );
            return false;
        }

        if (formData.description.trim().length < 30) {
            showValidationError(
                "Your professional description must contain at least 30 characters."
            );
            return false;
        }

        if (formData.description.trim().length > 500) {
            showValidationError(
                "Your professional description cannot exceed 500 characters."
            );
            return false;
        }

        return true;
    };

    // Submit application to backend
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        if (!validateForm()) return;

        const result = await showAlert({
            icon: "question",
            title: "Review Your Application",
            text: "Are you sure that all the information and uploaded documents are correct?",
            showCancelButton: true,
            confirmButtonText: "Yes, Submit Application",
            cancelButtonText: "Review Again",
            reverseButtons: true
        });

        if (!result.isConfirmed) return;

        setLoading(true);

        try {
            const applicationData = new FormData();

            // Personal information
            applicationData.append(
                "nicNumber",
                formData.nicNumber.trim().toUpperCase()
            );

            applicationData.append(
                "additionalPhone",
                formData.additionalPhone.trim()
            );

            // Address information
            applicationData.append(
                "residentialAddress",
                formData.address.trim()
            );

            applicationData.append("city", formData.city.trim());
            applicationData.append("district", formData.district);

            // Professional information
            applicationData.append(
                "qualifications",
                formData.qualifications.trim()
            );

            applicationData.append(
                "skills",
                JSON.stringify(formData.skills)
            );

            applicationData.append(
                "experienceYears",
                formData.experienceYears
            );

            applicationData.append(
                "workingAreas",
                JSON.stringify(formData.workingAreas)
            );

            applicationData.append(
                "description",
                formData.description.trim()
            );

            // Required documents
            applicationData.append("nicFront", files.nicFront);
            applicationData.append("nicBack", files.nicBack);
            applicationData.append("profilePhoto", files.profilePhoto);

            // Optional certificates
            files.certificates.forEach((file) => {
                applicationData.append("certificates", file);
            });

            // Send application to backend
            const response = await api.post(
                "/provider-applications",
                applicationData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data"
                    },
                    timeout: 60000
                }
            );

            await showAlert({
                icon: "success",
                title: "Application Submitted!",
                text:
                    response.data.message ||
                    "Your application has been submitted successfully. Please wait for admin approval.",
                confirmButtonText: "Continue"
            });

            // Navigate to pending approval page
            navigate("/provider/application-pending", {
                replace: true
            });

        } catch (error) {
            console.error(
                "Provider Application Error:",
                error.response?.data || error.message
            );

            const message =
                error.response?.data?.message ||
                "Unable to submit your application. Please try again.";

            showAlert({
                icon: "error",
                title: "Submission Failed",
                text: message,
                confirmButtonText: "OK"
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="provider-application-page">

            <div className="provider-application-container">

                {/* Header */}
                <div className="application-header">

                    <span className="application-tag">
                        SERVICE PROVIDER REGISTRATION
                    </span>

                    <h1>Complete Your Provider Profile</h1>

                    <p>
                        Submit your professional details and documents
                        to become a verified FixMate Lanka service provider.
                    </p>

                </div>

                {/* Admin Notice */}
                <div className="application-notice">

                    <FaIdCard />

                    <div>
                        <strong>Admin Verification Required</strong>

                        <p>
                            Your application will be reviewed by our admin
                            team. You can access the provider dashboard
                            after your application is approved.
                        </p>
                    </div>

                </div>

                <form onSubmit={handleSubmit} noValidate>

                    {/* Personal Information */}
                    <section className="application-section">

                        <div className="application-section-heading">
                            <FaUser />

                            <div>
                                <h2>Personal Information</h2>
                                <p>
                                    Provide your identification and contact details.
                                </p>
                            </div>
                        </div>

                        <div className="application-grid">

                            <div className="application-field">
                                <label>Full Name</label>

                                <input
                                    type="text"
                                    value={formData.fullName}
                                    readOnly
                                />

                                <small>
                                    Retrieved from your registration.
                                </small>
                            </div>

                            <div className="application-field">
                                <label>NIC Number *</label>

                                <input
                                    type="text"
                                    name="nicNumber"
                                    placeholder="Enter your NIC number"
                                    value={formData.nicNumber}
                                    onChange={handleChange}
                                    maxLength={12}
                                    autoComplete="off"
                                />
                            </div>

                            <div className="application-field">
                                <label>Contact Number</label>

                                <input
                                    type="tel"
                                    value={formData.phone}
                                    readOnly
                                />

                                <small>
                                    Retrieved from your registration.
                                </small>
                            </div>

                            <div className="application-field">
                                <label>Additional Contact Number</label>

                                <input
                                    type="tel"
                                    name="additionalPhone"
                                    placeholder="Optional contact number"
                                    value={formData.additionalPhone}
                                    onChange={handleChange}
                                    maxLength={16}
                                />
                            </div>

                        </div>

                    </section>

                    {/* Residential Address */}
                    <section className="application-section">

                        <div className="application-section-heading">
                            <FaMapMarkerAlt />

                            <div>
                                <h2>Residential Address</h2>
                                <p>Where do you currently live?</p>
                            </div>
                        </div>

                        <div className="application-field">
                            <label>Full Residential Address *</label>

                            <textarea
                                name="address"
                                rows="3"
                                placeholder="Enter your complete residential address"
                                value={formData.address}
                                onChange={handleChange}
                                maxLength={300}
                            />
                        </div>

                        <div className="application-grid">

                            <div className="application-field">
                                <label>City / Town *</label>

                                <input
                                    type="text"
                                    name="city"
                                    placeholder="Enter city or town"
                                    value={formData.city}
                                    onChange={handleChange}
                                    maxLength={100}
                                />
                            </div>

                            <div className="application-field">
                                <label>District *</label>

                                <select
                                    name="district"
                                    value={formData.district}
                                    onChange={handleChange}
                                >
                                    <option value="">
                                        Select District
                                    </option>

                                    {districts.map((district) => (
                                        <option
                                            key={district}
                                            value={district}
                                        >
                                            {district}
                                        </option>
                                    ))}
                                </select>
                            </div>

                        </div>

                    </section>

                    {/* Professional Information */}
                    <section className="application-section">

                        <div className="application-section-heading">
                            <FaBriefcase />

                            <div>
                                <h2>Professional Information</h2>
                                <p>
                                    Tell us about your professional background.
                                </p>
                            </div>
                        </div>

                        <div className="application-field">
                            <label>
                                Qualifications / Certifications *
                            </label>

                            <textarea
                                name="qualifications"
                                rows="3"
                                placeholder="Enter your qualifications, training and certificates"
                                value={formData.qualifications}
                                onChange={handleChange}
                                maxLength={1000}
                            />
                        </div>

                        <div className="application-field">
                            <label>Professional Skills *</label>

                            <div className="application-add-row">

                                <input
                                    type="text"
                                    placeholder="Example: Electrical Repairs"
                                    value={skillInput}
                                    onChange={(e) =>
                                        setSkillInput(e.target.value)
                                    }
                                    maxLength={60}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            addSkill();
                                        }
                                    }}
                                />

                                <button
                                    type="button"
                                    className="application-add-btn"
                                    onClick={addSkill}
                                >
                                    <FaPlus /> Add
                                </button>

                            </div>

                            <div className="application-tags">

                                {formData.skills.map((skill) => (
                                    <span key={skill}>
                                        {skill}

                                        <button
                                            type="button"
                                            onClick={() => removeSkill(skill)}
                                            aria-label={`Remove ${skill}`}
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}

                            </div>
                        </div>

                        <div className="application-field">
                            <label>Years of Experience *</label>

                            <select
                                name="experienceYears"
                                value={formData.experienceYears}
                                onChange={handleChange}
                            >
                                <option value="">
                                    Select Experience
                                </option>

                                <option value="0">Less than 1 year</option>
                                <option value="1">1 year</option>
                                <option value="2">2 years</option>
                                <option value="3">3 years</option>
                                <option value="4">4 years</option>
                                <option value="5">5 years</option>
                                <option value="6">6 years</option>
                                <option value="7">7 years</option>
                                <option value="8">8 years</option>
                                <option value="9">9 years</option>
                                <option value="10">10+ years</option>
                            </select>
                        </div>

                    </section>

                    {/* Working Areas */}
                    <section className="application-section">

                        <div className="application-section-heading">
                            <FaTools />

                            <div>
                                <h2>Service Areas</h2>
                                <p>
                                    Select the areas where you provide services.
                                </p>
                            </div>
                        </div>

                        <div className="application-field">
                            <label>Working Areas *</label>

                            <div className="application-add-row">

                                <input
                                    type="text"
                                    placeholder="Example: Colombo, Gampaha"
                                    value={areaInput}
                                    onChange={(e) =>
                                        setAreaInput(e.target.value)
                                    }
                                    maxLength={80}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            addWorkingArea();
                                        }
                                    }}
                                />

                                <button
                                    type="button"
                                    className="application-add-btn"
                                    onClick={addWorkingArea}
                                >
                                    <FaPlus /> Add
                                </button>

                            </div>

                            <div className="application-tags">

                                {formData.workingAreas.map((area) => (
                                    <span key={area}>
                                        {area}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeWorkingArea(area)
                                            }
                                            aria-label={`Remove ${area}`}
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}

                            </div>
                        </div>

                    </section>

                    {/* Verification Documents */}
                    <section className="application-section">

                        <div className="application-section-heading">
                            <FaFileUpload />

                            <div>
                                <h2>Verification Documents</h2>
                                <p>
                                    Upload clear and readable documents.
                                </p>
                            </div>
                        </div>

                        <div className="application-grid">

                            <div className="application-field">
                                <label>NIC Front Image *</label>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        handleFileChange(e, "nicFront")
                                    }
                                />

                                {files.nicFront && (
                                    <small>{files.nicFront.name}</small>
                                )}
                            </div>

                            <div className="application-field">
                                <label>NIC Back Image *</label>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        handleFileChange(e, "nicBack")
                                    }
                                />

                                {files.nicBack && (
                                    <small>{files.nicBack.name}</small>
                                )}
                            </div>

                            <div className="application-field">
                                <label>Certificates / Qualifications</label>

                                <input
                                    type="file"
                                    accept=".pdf,image/jpeg,image/png"
                                    multiple
                                    onChange={(e) =>
                                        handleFileChange(e, "certificates")
                                    }
                                />

                                <small>
                                    Maximum 5 files, 10 MB per file.
                                </small>

                                {files.certificates.map((file, index) => (
                                    <div
                                        className="application-file-item"
                                        key={`${file.name}-${index}`}
                                    >
                                        <span>{file.name}</span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeCertificate(index)
                                            }
                                            aria-label={`Remove ${file.name}`}
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                ))}

                            </div>

                            <div className="application-field">
                                <label>Profile Photo *</label>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) =>
                                        handleFileChange(e, "profilePhoto")
                                    }
                                />

                                {files.profilePhoto && (
                                    <small>{files.profilePhoto.name}</small>
                                )}
                            </div>

                        </div>

                        <p className="application-upload-note">
                            NIC and profile images: JPG, PNG or WEBP,
                            maximum 5 MB each. Certificates: PDF, JPG or PNG,
                            maximum 10 MB each.
                        </p>

                    </section>

                    {/* About */}
                    <section className="application-section">

                        <div className="application-section-heading">
                            <FaGraduationCap />

                            <div>
                                <h2>About Your Services</h2>
                                <p>
                                    Introduce yourself to potential customers.
                                </p>
                            </div>
                        </div>

                        <div className="application-field">
                            <label>Professional Description *</label>

                            <textarea
                                name="description"
                                rows="5"
                                maxLength={500}
                                placeholder="Describe your experience, services and what makes you a reliable professional..."
                                value={formData.description}
                                onChange={handleChange}
                            />

                            <small>
                                {formData.description.length}/500 characters
                                (minimum 30)
                            </small>
                        </div>

                    </section>

                    {/* Submit */}
                    <div className="application-submit-section">

                        <p>
                            Please ensure that all information is accurate.
                            Your details and documents will be reviewed by
                            the FixMate Lanka administration team.
                        </p>

                        <button
                            type="submit"
                            className="application-submit-btn"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm"
                                        role="status"
                                        aria-hidden="true"
                                    />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    Submit Application
                                    <FaArrowRight />
                                </>
                            )}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default ProviderApplication;
