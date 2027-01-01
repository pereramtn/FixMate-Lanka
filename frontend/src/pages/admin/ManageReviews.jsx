
import { useEffect, useState } from "react";
import {
    FaSearch,
    FaStar,
    FaEye,
    FaTrash,
    FaTimes,
    FaUser,
    FaTools,
    FaChevronLeft,
    FaChevronRight,
    FaRegCommentDots
} from "react-icons/fa";

import Swal from "sweetalert2";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./ManageReviews.css";


// ========================================
// HELPER FUNCTIONS
// ========================================

const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const getUserName = (user) => {
    return user?.fullName || "Unknown User";
};


// ========================================
// STAR RATING COMPONENT
// ========================================

const StarRating = ({ rating }) => {
    return (
        <div className="admin-review-stars">
            {[1, 2, 3, 4, 5].map((star) => (
                <FaStar
                    key={star}
                    className={star <= Number(rating) ? "star-filled" : "star-empty"}
                />
            ))}

            <span>{Number(rating || 0).toFixed(1)}</span>
        </div>
    );
};


// ========================================
// MAIN COMPONENT
// ========================================

const ManageReviews = () => {
    const { token } = useAuth();

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [activeSearch, setActiveSearch] = useState("");
    const [rating, setRating] = useState("all");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalReviews, setTotalReviews] = useState(0);

    const [selectedReview, setSelectedReview] = useState(null);
    const [deletingId, setDeletingId] = useState(null);


    // ========================================
    // FETCH REVIEWS
    // ========================================

    const fetchReviews = async () => {
        try {
            setLoading(true);

            const params = {
                page,
                limit: 10
            };

            if (rating !== "all") {
                params.rating = rating;
            }

            if (activeSearch.trim()) {
                params.search = activeSearch.trim();
            }

            const response = await api.get("/admin/reviews", {
                params,
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setReviews(response.data.reviews || []);
            setTotalReviews(response.data.totalReviews || 0);
            setTotalPages(response.data.totalPages || 1);

        } catch (error) {
            console.error("Fetch reviews error:", error);

            Swal.fire({
                icon: "error",
                title: "Unable to Load Reviews",
                text: error.response?.data?.message ||
                    "Something went wrong while loading reviews."
            });

        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        if (token) {
            fetchReviews();
        }
    }, [token, page, rating, activeSearch]);


    // ========================================
    // SEARCH
    // ========================================

    const handleSearch = () => {
        setPage(1);
        setActiveSearch(search.trim());
    };


    const handleReset = () => {
        setSearch("");
        setActiveSearch("");
        setRating("all");
        setPage(1);
    };


    // ========================================
    // DELETE REVIEW
    // ========================================

    const handleDeleteReview = async (review) => {
        const result = await Swal.fire({
            title: "Delete this review?",
            text: "This review will be permanently deleted. The provider's rating will also be recalculated.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#DC3545",
            cancelButtonColor: "#81746D"
        });

        if (!result.isConfirmed) return;

        try {
            setDeletingId(review._id);

            await api.delete(`/admin/reviews/${review._id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (selectedReview?._id === review._id) {
                setSelectedReview(null);
            }

            Swal.fire({
                icon: "success",
                title: "Review Deleted",
                text: "Review deleted and provider rating updated successfully.",
                confirmButtonColor: "#A65324"
            });

            // Refresh current list
            if (reviews.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                fetchReviews();
            }

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text: error.response?.data?.message ||
                    "Unable to delete this review."
            });

        } finally {
            setDeletingId(null);
        }
    };


    // ========================================
    // RENDER
    // ========================================

    return (
        <div className="manage-reviews-page">

            {/* PAGE HEADER */}
            <div className="reviews-page-header">
                <div>
                    <h2>Manage Reviews</h2>
                    <p>Monitor customer feedback and manage service reviews.</p>
                </div>

                <div className="reviews-total-card">
                    <span>Total Reviews</span>
                    <h3>{totalReviews}</h3>
                </div>
            </div>


            {/* FILTER CARD */}
            <div className="reviews-filter-card">

                <div className="reviews-search-row">

                    <div className="reviews-search-box">
                        <FaSearch />

                        <input
                            type="text"
                            placeholder="Search customer, provider or comment..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleSearch();
                            }}
                        />
                    </div>

                    <button
                        className="reviews-search-btn"
                        onClick={handleSearch}
                    >
                        <FaSearch /> Search
                    </button>

                    <button
                        className="reviews-reset-btn"
                        onClick={handleReset}
                    >
                        <FaTimes /> Reset
                    </button>

                </div>


                <div className="reviews-rating-filter">
                    <label>
                        <FaStar /> Filter by Rating
                    </label>

                    <select
                        value={rating}
                        onChange={(e) => {
                            setRating(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="all">All Ratings</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                    </select>
                </div>

            </div>


            {/* REVIEW TABLE */}
            <div className="reviews-table-card">

                <div className="reviews-table-header">
                    <div>
                        <h3>Customer Reviews</h3>
                        <p>All submitted service reviews.</p>
                    </div>

                    <span className="reviews-count">
                        {totalReviews} Records
                    </span>
                </div>


                {loading ? (
                    <div className="reviews-loading">
                        <div className="reviews-spinner"></div>
                        <p>Loading reviews...</p>
                    </div>
                ) : reviews.length === 0 ? (
                    <div className="reviews-empty">
                        <FaRegCommentDots />
                        <h3>No Reviews Found</h3>
                        <p>There are no reviews matching your search.</p>
                    </div>
                ) : (
                    <div className="reviews-table-wrapper">

                        <table className="reviews-table">

                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Service Provider</th>
                                    <th>Rating</th>
                                    <th>Review Comment</th>
                                    <th>Booking</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {reviews.map((review) => (
                                    <tr key={review._id}>

                                        <td>
                                            <div className="review-user-cell">
                                                <div className="review-avatar">
                                                    <FaUser />
                                                </div>

                                                <div>
                                                    <strong>{getUserName(review.customer)}</strong>
                                                    <small>{review.customer?.email || "N/A"}</small>
                                                </div>
                                            </div>
                                        </td>


                                        <td>
                                            <div className="review-provider-cell">
                                                <strong>{getUserName(review.provider)}</strong>
                                                <small>{review.provider?.email || "N/A"}</small>
                                            </div>
                                        </td>


                                        <td>
                                            <StarRating rating={review.rating} />
                                        </td>


                                        <td>
                                            <p className="review-comment-preview">
                                                {review.comment || "No comment provided."}
                                            </p>
                                        </td>


                                        <td>
                                            <span className="review-booking-id">
                                                #{String(review.booking?._id || review.booking || "").slice(-8).toUpperCase() || "N/A"}
                                            </span>
                                        </td>


                                        <td>{formatDate(review.createdAt)}</td>


                                        <td>
                                            <div className="review-action-buttons">

                                                <button
                                                    className="review-view-btn"
                                                    title="View Review"
                                                    onClick={() => setSelectedReview(review)}
                                                >
                                                    <FaEye />
                                                </button>

                                                <button
                                                    className="review-delete-btn"
                                                    title="Delete Review"
                                                    disabled={deletingId === review._id}
                                                    onClick={() => handleDeleteReview(review)}
                                                >
                                                    <FaTrash />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                )}


                {/* PAGINATION */}
                {!loading && reviews.length > 0 && (
                    <div className="reviews-pagination">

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


            {/* REVIEW DETAILS MODAL */}
            {selectedReview && (
                <div
                    className="review-modal-overlay"
                    onClick={() => setSelectedReview(null)}
                >

                    <div
                        className="review-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="review-modal-header">
                            <div>
                                <h3>Review Details</h3>
                                <p>
                                    Review #{String(selectedReview._id).slice(-8).toUpperCase()}
                                </p>
                            </div>

                            <button onClick={() => setSelectedReview(null)}>
                                <FaTimes />
                            </button>
                        </div>


                        <div className="review-modal-content">

                            <div className="review-modal-rating">
                                <StarRating rating={selectedReview.rating} />
                                <span>{formatDate(selectedReview.createdAt)}</span>
                            </div>


                            <div className="review-modal-section">
                                <h4><FaUser /> Customer Information</h4>

                                <p>
                                    <strong>Name:</strong>{" "}
                                    {getUserName(selectedReview.customer)}
                                </p>

                                <p>
                                    <strong>Email:</strong>{" "}
                                    {selectedReview.customer?.email || "N/A"}
                                </p>
                            </div>


                            <div className="review-modal-section">
                                <h4><FaTools /> Provider Information</h4>

                                <p>
                                    <strong>Name:</strong>{" "}
                                    {getUserName(selectedReview.provider)}
                                </p>

                                <p>
                                    <strong>Email:</strong>{" "}
                                    {selectedReview.provider?.email || "N/A"}
                                </p>
                            </div>


                            <div className="review-modal-section">
                                <h4><FaRegCommentDots /> Customer Feedback</h4>

                                <p className="review-full-comment">
                                    {selectedReview.comment || "No comment provided."}
                                </p>
                            </div>


                            <div className="review-modal-section">
                                <h4><FaTools /> Booking Information</h4>

                                <p>
                                    <strong>Service:</strong>{" "}
                                    {selectedReview.booking?.serviceTitle || "Home Service"}
                                </p>

                                <p>
                                    <strong>Booking ID:</strong>{" "}
                                    {selectedReview.booking?._id || selectedReview.booking || "N/A"}
                                </p>

                                <p>
                                    <strong>Preferred Date:</strong>{" "}
                                    {formatDate(selectedReview.booking?.preferredDate)}
                                </p>
                            </div>


                            <div className="review-modal-actions">
                                <button
                                    className="review-modal-delete-btn"
                                    disabled={deletingId === selectedReview._id}
                                    onClick={() => handleDeleteReview(selectedReview)}
                                >
                                    <FaTrash /> Delete Review
                                </button>
                            </div>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
};

export default ManageReviews;
