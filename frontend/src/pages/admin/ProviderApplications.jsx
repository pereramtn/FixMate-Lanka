
import { useEffect, useState } from "react";

import {
    FaSearch,
    FaEye,
    FaCheck,
    FaTimes,
    FaUser,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaTools,
    FaBriefcase,
    FaCalendarAlt,
    FaIdCard,
    FaFileAlt,
    FaSyncAlt
} from "react-icons/fa";

import Swal from "sweetalert2";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import "./ProviderApplications.css";

const ProviderApplications = () => {
    const { token } = useAuth();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    const [activeStatus, setActiveStatus] = useState("pending");
    const [searchTerm, setSearchTerm] = useState("");

    const [selectedApplication, setSelectedApplication] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    const [reviewingId, setReviewingId] = useState(null);

    const authConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // Fetch provider applications
    const fetchApplications = async () => {
        try {
            setLoading(true);

            const response = await api.get(
                `/admin/provider-applications?status=${activeStatus}`,
                authConfig
            );

            setApplications(response.data.applications || []);

        } catch (error) {
            console.error("Fetch applications error:", error);

            Swal.fire({
                icon: "error",
                title: "Unable to Load Applications",
                text:
                    error.response?.data?.message ||
                    "Please try again later.",
                confirmButtonColor: "#A65324"
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchApplications();
        }
    }, [activeStatus, token]);

    // Search applications
    const filteredApplications = applications.filter((application) => {
        const provider = application.provider || {};

        const searchValue = searchTerm.toLowerCase();

        return (
            provider.fullName?.toLowerCase().includes(searchValue) ||
            provider.email?.toLowerCase().includes(searchValue) ||
            provider.phone?.toLowerCase().includes(searchValue) ||
            application.city?.toLowerCase().includes(searchValue) ||
            application.district?.toLowerCase().includes(searchValue)
        );
    });

    // Open application details
    const handleViewDetails = (application) => {
        setSelectedApplication(application);
        setShowDetails(true);
    };

    // Review application
    const handleReview = async (application, status) => {
        let rejectionReason = "";

        if (status === "rejected") {
            const result = await Swal.fire({
                title: "Reject Application",
                input: "textarea",
                inputLabel: "Reason for rejection",
                inputPlaceholder: "Enter the reason for rejection...",
                inputAttributes: {
                    maxlength: 500
                },
                showCancelButton: true,
                confirmButtonText: "Reject Application",
                confirmButtonColor: "#DC3545",
                cancelButtonColor: "#81746D",
                inputValidator: (value) => {
                    if (!value || !value.trim()) {
                        return "Please provide a rejection reason.";
                    }
                }
            });

            if (!result.isConfirmed) return;

            rejectionReason = result.value.trim();

        } else {
            const result = await Swal.fire({
                title: "Approve Application?",
                text: "This provider will be approved to use the provider dashboard.",
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "Yes, Approve",
                confirmButtonColor: "#198754",
                cancelButtonColor: "#81746D"
            });

            if (!result.isConfirmed) return;
        }

        try {
            setReviewingId(application._id);

            await api.patch(
                `/admin/provider-applications/${application._id}/review`,
                {
                    status,
                    rejectionReason
                },
                authConfig
            );

            Swal.fire({
                icon: "success",
                title: status === "approved"
                    ? "Application Approved!"
                    : "Application Rejected!",
                text: status === "approved"
                    ? "The provider has been approved successfully."
                    : "The application has been rejected.",
                confirmButtonColor: "#A65324"
            });

            setShowDetails(false);
            setSelectedApplication(null);

            fetchApplications();

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Review Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to review this application.",
                confirmButtonColor: "#A65324"
            });

        } finally {
            setReviewingId(null);
        }
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-LK", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    };

    // Close details modal
    const closeDetails = () => {
        setShowDetails(false);
        setSelectedApplication(null);
    };

    return (
        <div className="admin-applications-page">

            {/* PAGE HEADER */}
            <div className="admin-applications-header">
                <div>
                    <h2>Provider Applications</h2>
                    <p>
                        Review and manage service provider registration applications.
                    </p>
                </div>

                <button
                    className="applications-refresh-btn"
                    onClick={fetchApplications}
                    disabled={loading}
                >
                    <FaSyncAlt />
                    Refresh
                </button>
            </div>

            {/* STATUS FILTERS */}
            <div className="application-status-tabs">

                {[
                    { label: "Pending", value: "pending" },
                    { label: "Approved", value: "approved" },
                    { label: "Rejected", value: "rejected" }
                ].map((tab) => (
                    <button
                        key={tab.value}
                        className={
                            activeStatus === tab.value
                                ? "status-tab active"
                                : "status-tab"
                        }
                        onClick={() => setActiveStatus(tab.value)}
                    >
                        {tab.label}
                    </button>
                ))}

            </div>

            {/* SEARCH */}
            <div className="applications-toolbar">

                <div className="applications-search">
                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Search by provider name, email or location..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <span className="applications-count">
                    {filteredApplications.length} Applications
                </span>

            </div>

            {/* APPLICATIONS TABLE */}
            <div className="applications-table-card">

                {loading ? (
                    <div className="applications-loading">
                        <div className="spinner-border text-warning" />
                        <p>Loading applications...</p>
                    </div>
                ) : filteredApplications.length === 0 ? (
                    <div className="applications-empty">
                        <FaFileAlt />

                        <h4>No Applications Found</h4>

                        <p>
                            There are no {activeStatus} applications to display.
                        </p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="applications-table">

                            <thead>
                                <tr>
                                    <th>Provider</th>
                                    <th>Contact</th>
                                    <th>Location</th>
                                    <th>Experience</th>
                                    <th>Submitted Date</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredApplications.map((application) => {
                                    const provider = application.provider || {};

                                    return (
                                        <tr key={application._id}>

                                            <td>
                                                <div className="application-provider-info">
                                                    <div className="provider-avatar">
                                                        <FaUser />
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {provider.fullName || "Unknown Provider"}
                                                        </strong>

                                                        <small>
                                                            {provider.email || "N/A"}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                {provider.phone || "N/A"}
                                            </td>

                                            <td>
                                                {application.city || "N/A"},
                                                {" "}
                                                {application.district || ""}
                                            </td>

                                            <td>
                                                {application.experienceYears ?? 0} Years
                                            </td>

                                            <td>
                                                {formatDate(application.createdAt)}
                                            </td>

                                            <td>
                                                <span
                                                    className={`application-status-badge ${application.status}`}
                                                >
                                                    {application.status}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    className="application-view-btn"
                                                    onClick={() => handleViewDetails(application)}
                                                    title="View Application"
                                                >
                                                    <FaEye />
                                                    View
                                                </button>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>

            {/* APPLICATION DETAILS MODAL */}
            {showDetails && selectedApplication && (
                <div
                    className="application-modal-overlay"
                    onClick={closeDetails}
                >
                    <div
                        className="application-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="application-modal-header">
                            <div>
                                <h3>Application Details</h3>
                                <p>
                                    Review provider information and documents.
                                </p>
                            </div>

                            <button
                                className="application-modal-close"
                                onClick={closeDetails}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="application-modal-body">

                            <div className="application-detail-section">

                                <h4>
                                    <FaUser />
                                    Personal Information
                                </h4>

                                <div className="application-detail-grid">

                                    <div>
                                        <label>Full Name</label>
                                        <p>{selectedApplication.provider?.fullName || "N/A"}</p>
                                    </div>

                                    <div>
                                        <label>Email</label>
                                        <p>{selectedApplication.provider?.email || "N/A"}</p>
                                    </div>

                                    <div>
                                        <label>Contact Number</label>
                                        <p>{selectedApplication.provider?.phone || "N/A"}</p>
                                    </div>

                                    <div>
                                        <label>Additional Phone</label>
                                        <p>{selectedApplication.additionalPhone || "N/A"}</p>
                                    </div>

                                    <div>
                                        <label>NIC Number</label>
                                        <p>{selectedApplication.nicNumber || "Hidden"}</p>
                                    </div>

                                </div>

                            </div>

                            <div className="application-detail-section">

                                <h4>
                                    <FaMapMarkerAlt />
                                    Residential Address
                                </h4>

                                <p className="application-description">
                                    {selectedApplication.residentialAddress || "N/A"}
                                </p>

                                <div className="application-detail-grid">

                                    <div>
                                        <label>City</label>
                                        <p>{selectedApplication.city || "N/A"}</p>
                                    </div>

                                    <div>
                                        <label>District</label>
                                        <p>{selectedApplication.district || "N/A"}</p>
                                    </div>

                                </div>

                            </div>

                            <div className="application-detail-section">

                                <h4>
                                    <FaBriefcase />
                                    Professional Information
                                </h4>

                                <div className="application-detail-grid">

                                    <div>
                                        <label>Experience</label>
                                        <p>
                                            {selectedApplication.experienceYears ?? 0} Years
                                        </p>
                                    </div>

                                    <div>
                                        <label>Qualifications</label>
                                        <p>{selectedApplication.qualifications || "N/A"}</p>
                                    </div>

                                </div>

                                <label className="application-field-label">
                                    Skills
                                </label>

                                <div className="application-tag-list">
                                    {(selectedApplication.skills || []).map((skill, index) => (
                                        <span key={index}>{skill}</span>
                                    ))}
                                </div>

                                <label className="application-field-label">
                                    Working Areas
                                </label>

                                <div className="application-tag-list">
                                    {(selectedApplication.workingAreas || []).map((area, index) => (
                                        <span key={index}>{area}</span>
                                    ))}
                                </div>

                                <label className="application-field-label">
                                    Description
                                </label>

                                <p className="application-description">
                                    {selectedApplication.description || "N/A"}
                                </p>

                            </div>

                            <div className="application-detail-section">

                                <h4>
                                    <FaIdCard />
                                    Verification Documents
                                </h4>

                                <p className="application-document-note">
                                    Document preview will be connected in the next step.
                                </p>

                                <div className="application-document-list">

                                    <div>
                                        <FaIdCard />
                                        <span>NIC Front Image</span>
                                        <strong>Uploaded</strong>
                                    </div>

                                    <div>
                                        <FaIdCard />
                                        <span>NIC Back Image</span>
                                        <strong>Uploaded</strong>
                                    </div>

                                    <div>
                                        <FaFileAlt />
                                        <span>Certificates</span>
                                        <strong>
                                            {selectedApplication.documents?.certificates?.length || 0} Files
                                        </strong>
                                    </div>

                                </div>

                            </div>

                            <div className="application-submitted-info">
                                <FaCalendarAlt />
                                Submitted on {formatDate(selectedApplication.createdAt)}
                            </div>

                        </div>

                        {activeStatus === "pending" && (
                            <div className="application-modal-footer">

                                <button
                                    className="application-reject-btn"
                                    onClick={() => handleReview(selectedApplication, "rejected")}
                                    disabled={reviewingId === selectedApplication._id}
                                >
                                    <FaTimes />
                                    Reject
                                </button>

                                <button
                                    className="application-approve-btn"
                                    onClick={() => handleReview(selectedApplication, "approved")}
                                    disabled={reviewingId === selectedApplication._id}
                                >
                                    <FaCheck />
                                    Approve
                                </button>

                            </div>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
};

export default ProviderApplications;
