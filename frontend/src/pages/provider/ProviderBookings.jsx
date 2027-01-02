
import { useEffect, useState } from "react";

import {
    FaClipboardList,
    FaCheckCircle,
    FaTimesCircle,
    FaSpinner
} from "react-icons/fa";

import Swal from "sweetalert2";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./ProviderBookings.css";

const ProviderBookings = () => {
    const { token } = useAuth();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processingId, setProcessingId] = useState(null);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/bookings/provider", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const bookingData =
                response.data.bookings ||
                response.data.data ||
                [];

            setBookings(bookingData);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load booking requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchBookings();
        }
    }, [token]);

    const handleBookingResponse = async (bookingId, status) => {
        const isAccepting = status === "accepted";

        const result = await Swal.fire({
            title: isAccepting ? "Accept Booking?" : "Reject Booking?",
            text: isAccepting
                ? "Are you sure you want to accept this booking request?"
                : "Are you sure you want to reject this booking request?",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: isAccepting ? "Yes, Accept" : "Yes, Reject",
            cancelButtonText: "Cancel",
            confirmButtonColor: isAccepting ? "#198754" : "#DC3545"
        });

        if (!result.isConfirmed) return;

        try {
            setProcessingId(bookingId);

            await api.patch(
                `/bookings/${bookingId}/respond`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await Swal.fire({
                title: "Success!",
                text: isAccepting
                    ? "Booking accepted successfully."
                    : "Booking rejected successfully.",
                icon: "success",
                confirmButtonColor: "#A65324"
            });

            await fetchBookings();
        } catch (err) {
            Swal.fire({
                title: "Error",
                text:
                    err.response?.data?.message ||
                    "Unable to update booking status.",
                icon: "error",
                confirmButtonColor: "#A65324"
            });
        } finally {
            setProcessingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-LK", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    if (loading) {
        return (
            <div className="provider-bookings-loading">
                <FaSpinner className="loading-spinner" />
                <p>Loading booking requests...</p>
            </div>
        );
    }

    return (
        <div className="provider-bookings-page">

            <div className="provider-bookings-heading">
                <div>
                    <h2>Booking Requests</h2>
                    <p>View and manage service requests from customers.</p>
                </div>

                <div className="booking-count">
                    <FaClipboardList />
                    <span>{bookings.length} Requests</span>
                </div>
            </div>

            {error && (
                <div className="booking-error">
                    {error}
                    <button onClick={fetchBookings}>
                        Try Again
                    </button>
                </div>
            )}

            {!error && bookings.length === 0 && (
                <div className="booking-empty-state">
                    <FaClipboardList />
                    <h4>No Booking Requests Yet</h4>
                    <p>
                        New customer booking requests will appear here.
                    </p>
                </div>
            )}

            <div className="provider-bookings-list">

                {bookings.map((booking) => {
                    const customerName =
                        booking.customer?.fullName ||
                        booking.customer?.name ||
                        "Customer";

                    const serviceName =
                        booking.category?.name ||
                        booking.serviceName ||
                        "Home Service";

                    const location = booking.serviceLocation || {};

                    const isPending = booking.status === "pending";

                    return (
                        <div className="provider-booking-card" key={booking._id}>

                            <div className="booking-card-top">
                                <div>
                                    <span className="booking-reference">
                                        Booking ID: {booking._id}
                                    </span>

                                    <h4>{serviceName}</h4>
                                    <p>Customer: {customerName}</p>
                                </div>

                                <span className={`booking-status ${booking.status}`}>
                                    {booking.status?.replace("_", " ") || "Unknown"}
                                </span>
                            </div>

                            <div className="booking-card-details">

                                <div>
                                    <span>Preferred Date</span>
                                    <strong>
                                        {formatDate(booking.preferredDate)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Location</span>
                                    <strong>
                                        {[location.address, location.city, location.district]
                                            .filter(Boolean)
                                            .join(", ") || "Not specified"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Estimated Budget</span>
                                    <strong>
                                        LKR {Number(booking.estimatedBudget || 0).toLocaleString("en-LK")}
                                    </strong>
                                </div>

                            </div>

                            {booking.description && (
                                <div className="booking-description">
                                    <span>Customer Description</span>
                                    <p>{booking.description}</p>
                                </div>
                            )}

                            {isPending && (
                                <div className="booking-card-actions">

                                    <button
                                        className="booking-accept-btn"
                                        disabled={processingId === booking._id}
                                        onClick={() =>
                                            handleBookingResponse(
                                                booking._id,
                                                "accepted"
                                            )
                                        }
                                    >
                                        <FaCheckCircle />
                                        Accept
                                    </button>

                                    <button
                                        className="booking-reject-btn"
                                        disabled={processingId === booking._id}
                                        onClick={() =>
                                            handleBookingResponse(
                                                booking._id,
                                                "rejected"
                                            )
                                        }
                                    >
                                        <FaTimesCircle />
                                        Reject
                                    </button>

                                </div>
                            )}

                        </div>
                    );
                })}

            </div>
        </div>
    );
};

export default ProviderBookings;
