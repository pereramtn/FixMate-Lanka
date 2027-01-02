
import { useEffect, useState } from "react";

import {
    FaStar,
    FaRegStar,
    FaCommentDots,
    FaSpinner,
    FaStarHalfAlt
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import "./ProviderReviews.css";

const ProviderReviews = () => {
    const { user, token } = useAuth();

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `/reviews/provider/${user?._id || user?.id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const reviewData =
                    response.data.reviews ||
                    response.data.data ||
                    [];

                setReviews(reviewData);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load customer reviews."
                );
            } finally {
                setLoading(false);
            }
        };

        if (user?._id || user?.id) {
            fetchReviews();
        }
    }, [user, token]);

    const averageRating = reviews.length
        ? reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
        ) / reviews.length
        : 0;

    const renderStars = (rating) => {
        const roundedRating = Math.round(Number(rating) || 0);

        return (
            <div className="provider-review-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                    star <= roundedRating
                        ? <FaStar key={star} />
                        : <FaRegStar key={star} />
                ))}
            </div>
        );
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-LK", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    if (loading) {
        return (
            <div className="provider-reviews-loading">
                <FaSpinner className="reviews-spinner" />
                <p>Loading customer reviews...</p>
            </div>
        );
    }

    return (
        <div className="provider-reviews-page">

            <div className="provider-reviews-heading">
                <div>
                    <h2>My Reviews</h2>
                    <p>See what customers say about your services.</p>
                </div>
            </div>

            {error && (
                <div className="provider-reviews-error">
                    {error}
                    <button onClick={() => window.location.reload()}>
                        Try Again
                    </button>
                </div>
            )}

            {!error && (
                <>
                    <div className="provider-rating-overview">

                        <div className="rating-main-card">
                            <span className="rating-label">Overall Rating</span>

                            <h2>{averageRating.toFixed(1)}</h2>

                            {renderStars(averageRating)}

                            <p>Based on {reviews.length} customer reviews</p>
                        </div>

                        <div className="rating-total-card">
                            <div className="rating-total-icon">
                                <FaCommentDots />
                            </div>

                            <div>
                                <span>Total Reviews</span>
                                <h3>{reviews.length}</h3>
                                <p>Customer feedback received</p>
                            </div>
                        </div>

                    </div>

                    <div className="provider-reviews-section-heading">
                        <h4>Customer Feedback</h4>
                        <span>{reviews.length} Reviews</span>
                    </div>

                    {reviews.length === 0 ? (
                        <div className="provider-reviews-empty">
                            <FaCommentDots />
                            <h4>No Reviews Yet</h4>
                            <p>
                                Customer reviews will appear here after
                                they rate your completed services.
                            </p>
                        </div>
                    ) : (
                        <div className="provider-reviews-list">

                            {reviews.map((review) => (
                                <div
                                    className="provider-review-card"
                                    key={review._id}
                                >
                                    <div className="provider-review-top">

                                        <div className="review-customer">
                                            <div className="review-avatar">
                                                {(review.customer?.fullName ||
                                                    review.customer?.name ||
                                                    "C").charAt(0).toUpperCase()}
                                            </div>

                                            <div>
                                                <h5>
                                                    {review.customer?.fullName ||
                                                        review.customer?.name ||
                                                        "Customer"}
                                                </h5>

                                                <span>
                                                    {formatDate(review.createdAt)}
                                                </span>
                                            </div>
                                        </div>

                                        {renderStars(review.rating)}

                                    </div>

                                    <div className="provider-review-content">
                                        <p>
                                            {review.comment ||
                                                "No written feedback provided."}
                                        </p>
                                    </div>

                                </div>
                            ))}

                        </div>
                    )}
                </>
            )}

        </div>
    );
};

export default ProviderReviews;
