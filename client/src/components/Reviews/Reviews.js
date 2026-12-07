import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./Reviews.css";

const API_URL = "http://localhost:5000/api/reviews";

function Reviews() {
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const token = localStorage.getItem("token");

    let currentUser = null;

    try {
        currentUser = JSON.parse(localStorage.getItem("user"));
    } catch {
        currentUser = null;
    }

    const fetchReviews = useCallback(async () => {
        try {
            const res = await axios.get(API_URL);
            setReviews(res.data.data || []);
            setError("");
        } catch (err) {
            setError("Could not load reviews. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!token) {
            setError("Please login to submit a review.");
            return;
        }

        if (rating === 0 || !comment.trim()) {
            setError("Please choose a rating and write your comment.");
            return;
        }

        setSubmitting(true);

        try {
            await axios.post(
                API_URL,
                { rating, comment: comment.trim() },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setRating(0);
            setComment("");
            await fetchReviews();
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not submit review."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const deleteReview = async (id) => {
        if (!window.confirm("Are you sure you want to delete this review?")) {
            return;
        }

        try {
            await axios.delete(`${API_URL}/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            await fetchReviews();
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not delete review."
            );
        }
    };

    const averageRating = reviews.length
        ? (
            reviews.reduce((sum, review) => sum + review.rating, 0) /
            reviews.length
        ).toFixed(1)
        : "0.0";

    const getPercentage = (star) => {
        if (reviews.length === 0) return 0;

        return (
            reviews.filter((review) => review.rating === star).length /
            reviews.length
        ) * 100;
    };

    const renderStars = (value) => (
        <>
            {"★".repeat(value)}
            {"☆".repeat(5 - value)}
        </>
    );

    return (
        <div className="reviews-page">
            {/* <header className="reviews-header">
                <div className="reviews-header-content">
                    <div>
                        <p className="reviews-eyebrow">CAMPUS LOST & FOUND</p>
                        <h1>Reviews & Feedback</h1>
                        <p className="reviews-header-description">
                            Your feedback helps us build a better campus community.
                        </p>
                    </div>

                    <a href="/" className="reviews-home-link">
                        Back to Home
                    </a>
                </div>
            </header> */}

            <main className="reviews-main">
                {error && (
                    <div className="reviews-error" role="alert">
                        {error}
                        <button
                            type="button"
                            onClick={() => setError("")}
                            aria-label="Close error"
                        >
                            ×
                        </button>
                    </div>
                )}

                <div className="reviews-layout">
                    <section className="reviews-list-section">
                        <div className="reviews-section-heading">
                            <div>
                                <span className="reviews-section-label">
                                    COMMUNITY VOICES
                                </span>
                               <h2>Community Reviews</h2>
                            </div>

                            <span className="reviews-count">
                                {reviews.length} {reviews.length === 1 ? "Review" : "Reviews"}
                            </span>
                        </div>

                        <div className="review-form-card">
                            <div className="review-form-heading">
                                <div className="review-form-icon">✦</div>
                                <div>
                                    <h3>Share Your Experience</h3>
                                    <p>Help us improve the Lost & Found experience.</p>
                                </div>
                            </div>

                            {token ? (
                                <form onSubmit={handleSubmit}>
                                    <label className="review-input-label">
                                        Rate Your Experience
                                    </label>

                                    <div className="rating-picker" aria-label="Choose your rating">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                className={
                                                    star <= rating
                                                        ? "rating-star selected"
                                                        : "rating-star"
                                                }
                                                onClick={() => setRating(star)}
                                                aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                                                aria-pressed={rating === star}
                                            >
                                                ★
                                            </button>
                                        ))}
                                    </div>

                                    <label
                                        className="review-input-label"
                                        htmlFor="review-comment"
                                    >
                                        Your Comment
                                    </label>

                                    <textarea
                                        id="review-comment"
                                        className="review-textarea"
                                        rows="4"
                                        placeholder="Tell us about your experience..."
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        required
                                    />

                                    <button
                                        type="submit"
                                        className="review-submit-button"
                                        disabled={rating === 0 || !comment.trim() || submitting}
                                    >
                                        {submitting ? "Submitting..." : "Submit Review"}
                                        {!submitting && <span>→</span>}
                                    </button>
                                </form>
                            ) : (
                                <div className="review-login-message">
                                    <p>Please login to share your experience.</p>
                                    <a href="/login">Login to continue</a>
                                </div>
                            )}
                        </div>

                        <div className="reviews-list-heading">
                            <h3>What People Say</h3>
                            <span>Real feedback from our community</span>
                        </div>

                        {loading ? (
                            <div className="reviews-state">
                                <div className="reviews-spinner"></div>
                                <p>Loading reviews...</p>
                            </div>
                        ) : reviews.length === 0 ? (
                            <div className="reviews-state reviews-empty">
                                <div className="reviews-empty-icon">☆</div>
                                <h3>No reviews yet</h3>
                                <p>Be the first to share your experience!</p>
                            </div>
                        ) : (
                            <div className="reviews-cards">
                                {reviews.map((review) => {
                                    const reviewUser = review.user;

                                    const reviewUserId =
                                        reviewUser && typeof reviewUser === "object"
                                            ? reviewUser._id
                                            : reviewUser;

                                    const isOwner =
                                        currentUser?._id &&
                                        reviewUserId &&
                                        reviewUserId.toString() === currentUser._id.toString();

                                    return (
                                        <article
                                            key={review._id}
                                            className="review-card"
                                        >
                                            <div className="review-card-top">
                                                <div className="review-user">
                                                    <div className="review-avatar">
                                                        {(reviewUser?.name || "U")
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <h4>
                                                            {reviewUser?.name || "User"}
                                                        </h4>
                                                        <span className="review-date">
                                                            {review.createdAt
                                                                ? new Date(review.createdAt).toLocaleDateString()
                                                                : ""}
                                                        </span>
                                                    </div>
                                                </div>

                                                {token && isOwner && (
                                                    <button
                                                        type="button"
                                                        className="review-delete-button"
                                                        onClick={() => deleteReview(review._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </div>

                                            <div className="review-card-stars">
                                                {renderStars(review.rating)}
                                            </div>

                                            <p className="review-comment">
                                                {review.comment}
                                            </p>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    <aside className="reviews-sidebar">
                        <div className="rating-summary-card">
                            <span className="reviews-section-label">
                                OUR COMMUNITY
                            </span>

                            <h3>Overall Rating</h3>

                            <div className="rating-average">
                                {averageRating}
                                <span>/ 5</span>
                            </div>

                            <div className="rating-summary-stars">
                                {renderStars(Math.round(Number(averageRating)))}
                            </div>

                            <p className="rating-total">
                                Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                            </p>

                            <div className="rating-divider"></div>

                            <h4 className="rating-breakdown-title">
                                Rating Breakdown
                            </h4>

                            {[5, 4, 3, 2, 1].map((star) => (
                                <div className="rating-breakdown-row" key={star}>
                                    <span className="rating-breakdown-star">
                                        {star} ★
                                    </span>

                                    <div className="rating-progress">
                                        <div
                                            className="rating-progress-fill"
                                            style={{
                                                width: `${getPercentage(star)}%`
                                            }}
                                        ></div>
                                    </div>

                                    <span className="rating-percentage">
                                        {Math.round(getPercentage(star))}%
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="reviews-note-card">
                            <span>✦</span>
                            <h4>Thank You!</h4>
                            <p>
                                Every review helps us improve the Lost & Found
                                experience for everyone on campus.
                            </p>
                        </div>
                    </aside>
                </div>
            </main>

            <footer className="reviews-footer">
                <p>© 2026 Campus Lost & Found. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default Reviews;