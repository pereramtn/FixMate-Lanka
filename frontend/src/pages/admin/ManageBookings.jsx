
import { useEffect, useState } from "react";
import { FaEye, FaSearch, FaFilter, FaCalendarAlt, FaTimes, FaMapMarkerAlt, FaUser, FaTools, FaChevronLeft, FaChevronRight, FaBan } from "react-icons/fa";
import Swal from "sweetalert2";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./ManageBookings.css";

const statusOptions = [
    "all",
    "pending",
    "accepted",
    "rejected",
    "in_progress",
    "completed",
    "cancelled"
];

const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status.replace("_", " ").replace(/\b\w/g, (char) =>
        char.toUpperCase()
    );
};

const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const formatDateTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short"
    });
};

const ManageBookings = () => {
    const { token } = useAuth();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalBookings, setTotalBookings] = useState(0);

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    // ========================================
    // FETCH BOOKINGS
    // ========================================

    const fetchBookings = async () => {
        try {
            setLoading(true);

            const params = {
                page,
                limit: 10
            };

            if (search.trim()) params.search = search.trim();
            if (status !== "all") params.status = status;
            if (dateFrom) params.dateFrom = dateFrom;
            if (dateTo) params.dateTo = dateTo;

            const response = await api.get("/admin/bookings", {
                params,
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setBookings(response.data.bookings || []);
            setTotalBookings(response.data.totalBookings || 0);
            setTotalPages(response.data.totalPages || 1);

        } catch (error) {
            console.error("Fetch bookings error:", error);

            Swal.fire({
                icon: "error",
                title: "Unable to Load Bookings",
                text: error.response?.data?.message ||
                    "Something went wrong while loading bookings."
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchBookings();
        }
    }, [token, page, status, dateFrom, dateTo]);

    // Search when Enter is pressed or Search button is clicked.
    const handleSearch = () => {
        if (page !== 1) {
            setPage(1);
        } else {
            fetchBookings();
        }
    };

    const handleResetFilters = () => {
        setSearch("");
        setStatus("all");
        setDateFrom("");
        setDateTo("");
        setPage(1);
    };

    // ========================================
    // VIEW BOOKING DETAILS
    // ========================================

    const handleViewDetails = async (bookingId) => {
        try {
            setDetailsLoading(true);
            setSelectedBooking(null);

            const response = await api.get(
                `/admin/bookings/${bookingId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSelectedBooking(response.data.booking);

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Unable to Load Details",
                text: error.response?.data?.message ||
                    "Could not load booking details."
            });
        } finally {
            setDetailsLoading(false);
        }
    };

    // ========================================
    // CANCEL BOOKING
    // ========================================

    const handleCancelBooking = async (booking) => {
        const result = await Swal.fire({
            title: "Cancel this booking?",
            text: "Please provide a reason for cancelling this booking.",
            input: "textarea",
            inputPlaceholder: "Enter cancellation reason...",
            inputAttributes: {
                maxlength: 500
            },
            inputValidator: (value) => {
                if (!value || !value.trim()) {
                    return "Cancellation reason is required.";
                }

                if (value.trim().length > 500) {
                    return "Reason cannot exceed 500 characters.";
                }

                return null;
            },
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Cancel Booking",
            cancelButtonText: "Keep Booking",
            confirmButtonColor: "#DC3545",
            cancelButtonColor: "#81746D"
        });

        if (!result.isConfirmed) return;

        try {
            await api.patch(
                `/admin/bookings/${booking._id}/cancel`,
                {
                    reason: result.value.trim()
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            Swal.fire({
                icon: "success",
                title: "Booking Cancelled",
                text: "The booking has been cancelled successfully.",
                confirmButtonColor: "#A65324"
            });

            setSelectedBooking(null);
            fetchBookings();

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Cancellation Failed",
                text: error.response?.data?.message ||
                    "Unable to cancel this booking."
            });
        }
    };

    // ========================================
    // BOOKING HELPERS
    // ========================================

    const getCustomerName = (booking) => {
        return booking.customer?.fullName || "Unknown Customer";
    };

    const getProviderName = (booking) => {
        return booking.provider?.fullName || "Unknown Provider";
    };

    const getCategoryName = (booking) => {
        return booking.category?.name ||
            booking.title ||
            booking.serviceTitle ||
            "Home Service";
    };

    const getLocation = (booking) => {
        const location = booking.serviceLocation;

        if (!location) return "N/A";

        return [
            location.city,
            location.district
        ].filter(Boolean).join(", ") || location.address || "N/A";
    };

    return (
        <div className="manage-bookings-page">

            {/* PAGE HEADER */}
            <div className="bookings-page-header">
                <div>
                    <h2>Manage Bookings</h2>
                    <p>Monitor and manage all customer service bookings.</p>
                </div>

                <div className="bookings-total-card">
                    <span>Total Bookings</span>
                    <h3>{totalBookings}</h3>
                </div>
            </div>


            {/* FILTER SECTION */}
            <div className="bookings-filter-card">

                <div className="bookings-search-row">

                    <div className="bookings-search-box">
                        <FaSearch />

                        <input
                            type="text"
                            placeholder="Search bookings..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleSearch();
                            }}
                        />
                    </div>

                    <button
                        className="bookings-search-btn"
                        onClick={handleSearch}
                    >
                        <FaSearch /> Search
                    </button>

                    <button
                        className="bookings-reset-btn"
                        onClick={handleResetFilters}
                    >
                        <FaTimes /> Reset
                    </button>

                </div>


                <div className="bookings-advanced-filters">

                    <div className="bookings-filter-group">
                        <label>
                            <FaFilter /> Booking Status
                        </label>

                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                setPage(1);
                            }}
                        >
                            {statusOptions.map((item) => (
                                <option key={item} value={item}>
                                    {item === "all" ? "All Statuses" : formatStatus(item)}
                                </option>
                            ))}
                        </select>
                    </div>


                    <div className="bookings-filter-group">
                        <label>
                            <FaCalendarAlt /> From Date
                        </label>

                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => {
                                setDateFrom(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>


                    <div className="bookings-filter-group">
                        <label>
                            <FaCalendarAlt /> To Date
                        </label>

                        <input
                            type="date"
                            value={dateTo}
                            min={dateFrom || undefined}
                            onChange={(e) => {
                                setDateTo(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>

                </div>
            </div>


            {/* BOOKINGS TABLE */}
            <div className="bookings-table-card">

                <div className="bookings-table-header">
                    <div>
                        <h3>All Bookings</h3>
                        <p>View booking information and manage requests.</p>
                    </div>

                    <span className="bookings-count">
                        {totalBookings} Records
                    </span>
                </div>


                {loading ? (
                    <div className="bookings-loading">
                        <div className="bookings-spinner"></div>
                        <p>Loading bookings...</p>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="bookings-empty">
                        <FaTools />
                        <h3>No Bookings Found</h3>
                        <p>There are no bookings matching your filters.</p>
                    </div>
                ) : (
                    <div className="bookings-table-wrapper">
                        <table className="bookings-table">
                            <thead>
                                <tr>
                                    <th>Booking</th>
                                    <th>Customer</th>
                                    <th>Provider</th>
                                    <th>Location</th>
                                    <th>Preferred Date</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {bookings.map((booking) => (
                                    <tr key={booking._id}>

                                        <td>
                                            <div className="booking-service-cell">
                                                <strong>{getCategoryName(booking)}</strong>
                                                <small>
                                                    #{String(booking._id).slice(-8).toUpperCase()}
                                                </small>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="booking-person-cell">
                                                <strong>{getCustomerName(booking)}</strong>
                                                <small>{booking.customer?.email || "N/A"}</small>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="booking-person-cell">
                                                <strong>{getProviderName(booking)}</strong>
                                                <small>{booking.provider?.email || "N/A"}</small>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="booking-location-cell">
                                                <FaMapMarkerAlt />
                                                {getLocation(booking)}
                                            </span>
                                        </td>

                                        <td>{formatDate(booking.preferredDate)}</td>

                                        <td>
                                            <span className={`booking-status status-${booking.status}`}>
                                                {formatStatus(booking.status)}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="booking-action-buttons">

                                                <button
                                                    className="booking-view-btn"
                                                    title="View Details"
                                                    onClick={() => handleViewDetails(booking._id)}
                                                >
                                                    <FaEye />
                                                </button>

                                                {["pending", "accepted"].includes(booking.status) && (
                                                    <button
                                                        className="booking-cancel-btn"
                                                        title="Cancel Booking"
                                                        onClick={() => handleCancelBooking(booking)}
                                                    >
                                                        <FaBan />
                                                    </button>
                                                )}

                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}


                {/* PAGINATION */}
                {!loading && bookings.length > 0 && (
                    <div className="bookings-pagination">

                        <span>
                            Page {page} of {totalPages}
                        </span>

                        <div>
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage((current) => current - 1)}
                            >
                                <FaChevronLeft />
                            </button>

                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage((current) => current + 1)}
                            >
                                <FaChevronRight />
                            </button>
                        </div>

                    </div>
                )}

            </div>


            {/* BOOKING DETAILS MODAL */}
            {(selectedBooking || detailsLoading) && (
                <div
                    className="booking-modal-overlay"
                    onClick={() => {
                        if (!detailsLoading) setSelectedBooking(null);
                    }}
                >
                    <div
                        className="booking-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="booking-modal-header">
                            <div>
                                <h3>Booking Details</h3>
                                <p>
                                    {selectedBooking
                                        ? `Booking #${String(selectedBooking._id).slice(-8).toUpperCase()}`
                                        : "Loading booking information..."}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedBooking(null)}
                                disabled={detailsLoading}
                            >
                                <FaTimes />
                            </button>
                        </div>


                        {detailsLoading ? (
                            <div className="bookings-loading">
                                <div className="bookings-spinner"></div>
                                <p>Loading details...</p>
                            </div>
                        ) : selectedBooking && (
                            <div className="booking-modal-content">

                                <div className="booking-detail-status-row">
                                    <span className={`booking-status status-${selectedBooking.status}`}>
                                        {formatStatus(selectedBooking.status)}
                                    </span>

                                    <span>
                                        Created: {formatDateTime(selectedBooking.createdAt)}
                                    </span>
                                </div>


                                <div className="booking-detail-section">
                                    <h4><FaTools /> Service Information</h4>

                                    <div className="booking-detail-grid">
                                        <div>
                                            <label>Service Category</label>
                                            <strong>{getCategoryName(selectedBooking)}</strong>
                                        </div>

                                        <div>
                                            <label>Preferred Date</label>
                                            <strong>{formatDate(selectedBooking.preferredDate)}</strong>
                                        </div>

                                        <div>
                                            <label>Estimated Budget</label>
                                            <strong>
                                                {selectedBooking.estimatedBudget != null
                                                    ? `LKR ${Number(selectedBooking.estimatedBudget).toLocaleString("en-LK")}`
                                                    : "Not specified"}
                                            </strong>
                                        </div>

                                        <div>
                                            <label>Location</label>
                                            <strong>{getLocation(selectedBooking)}</strong>
                                        </div>
                                    </div>

                                    <div className="booking-detail-description">
                                        <label>Service Description</label>
                                        <p>{selectedBooking.description || "No description provided."}</p>
                                    </div>

                                    {selectedBooking.serviceLocation?.address && (
                                        <div className="booking-detail-description">
                                            <label>Full Address</label>
                                            <p>{selectedBooking.serviceLocation.address}</p>
                                        </div>
                                    )}
                                </div>


                                <div className="booking-detail-section">
                                    <h4><FaUser /> Customer Information</h4>

                                    <div className="booking-detail-grid">
                                        <div>
                                            <label>Name</label>
                                            <strong>{getCustomerName(selectedBooking)}</strong>
                                        </div>

                                        <div>
                                            <label>Email</label>
                                            <strong>{selectedBooking.customer?.email || "N/A"}</strong>
                                        </div>

                                        <div>
                                            <label>Phone</label>
                                            <strong>{selectedBooking.customer?.phone || "N/A"}</strong>
                                        </div>
                                    </div>
                                </div>


                                <div className="booking-detail-section">
                                    <h4><FaTools /> Provider Information</h4>

                                    <div className="booking-detail-grid">
                                        <div>
                                            <label>Name</label>
                                            <strong>{getProviderName(selectedBooking)}</strong>
                                        </div>

                                        <div>
                                            <label>Email</label>
                                            <strong>{selectedBooking.provider?.email || "N/A"}</strong>
                                        </div>

                                        <div>
                                            <label>Phone</label>
                                            <strong>{selectedBooking.provider?.phone || "N/A"}</strong>
                                        </div>
                                    </div>
                                </div>


                                {selectedBooking.providerResponse && (
                                    <div className="booking-detail-description">
                                        <label>Provider Response</label>
                                        <p>{selectedBooking.providerResponse}</p>
                                    </div>
                                )}


                                {["pending", "accepted"].includes(selectedBooking.status) && (
                                    <div className="booking-modal-actions">
                                        <button
                                            className="booking-modal-cancel-btn"
                                            onClick={() => handleCancelBooking(selectedBooking)}
                                        >
                                            <FaBan /> Cancel Booking
                                        </button>
                                    </div>
                                )}

                            </div>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
};

export default ManageBookings;
