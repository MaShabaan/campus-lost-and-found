
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/reviews';

function Reviews() {
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem('token');

    let currentUser = null;

    try {
        currentUser = JSON.parse(localStorage.getItem('user'));
    } catch {
        currentUser = null;
    }

    const fetchReviews = useCallback(async () => {
        try {
            const res = await axios.get(API_URL);
            setReviews(res.data.data);
        } catch (err) {
            setError('Could not load reviews. Please try again.');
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
        setError('');

        if (!token) {
            setError('Please login to submit a review.');
            return;
        }

        try {
            await axios.post(
                API_URL,
                { rating, comment },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setRating(0);
            setComment('');
            await fetchReviews();

        } catch (err) {
            setError(
                err.response?.data?.message || 'Could not submit review.'
            );
        }
    };

    const deleteReview = async (id) => {
        if (!window.confirm('Are you sure you want to delete this review?')) {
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
                err.response?.data?.message || 'Could not delete review.'
            );
        }
    };

    const averageRating = reviews.length
        ? (
            reviews.reduce((sum, review) => sum + review.rating, 0) /
            reviews.length
        ).toFixed(1)
        : '0.0';

    const getPercentage = (star) => {
        if (reviews.length === 0) return 0;

        return (
            reviews.filter((review) => review.rating === star).length /
            reviews.length
        ) * 100;
    };

    const mainColor = '#b89b72';
    const darkColor = '#98784f';

    return (
        <div className="container mt-5 mb-5">
            <h2 className="mb-4 fw-bold" style={{ color: darkColor }}>
                Reviews & Feedback
            </h2>

            <hr />

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            <div className="row mt-4">
                <div className="col-lg-8">

                    <h4 className="mb-4" style={{ color: darkColor }}>
                        {reviews.length} Reviews
                    </h4>

                    <div className="card border-0 shadow-sm p-4 mb-4">
                        <h5 className="mb-3" style={{ color: darkColor }}>
                            Share Your Experience
                        </h5>

                        {token ? (
                            <form onSubmit={handleSubmit}>
                                <label className="mb-2">
                                    Your Rating
                                </label>

                                <div className="mb-3">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span
                                            key={star}
                                            onClick={() => setRating(star)}
                                            style={{
                                                fontSize: '30px',
                                                cursor: 'pointer',
                                                color: star <= rating
                                                    ? '#b79f50'
                                                    : '#ddd',
                                                marginRight: '5px'
                                            }}
                                        >
                                            ★
                                        </span>
                                    ))}
                                </div>

                                <textarea
                                    className="form-control mb-3"
                                    rows="3"
                                    placeholder="Write your experience..."
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    required
                                />

                                <button
                                    type="submit"
                                    className="btn text-white"
                                    style={{ backgroundColor: mainColor }}
                                    disabled={rating === 0 || !comment.trim()}
                                >
                                    Submit Review
                                </button>
                            </form>
                        ) : (
                            <p className="text-muted mb-0">
                                Please login to share your experience.
                            </p>
                        )}
                    </div>

                    <h4 className="mb-3" style={{ color: darkColor }}>
                        Customer Reviews
                    </h4>

                    {loading ? (
                        <p>Loading reviews...</p>
                    ) : reviews.length === 0 ? (
                        <p className="text-muted">
                            No reviews yet. Be the first to share your experience!
                        </p>
                    ) : (
                        reviews.map((review) => {
                            const reviewUser = review.user;
                            const isOwner =
                                currentUser &&
                                reviewUser &&
                                (reviewUser._id || reviewUser).toString() ===
                                currentUser._id;

                            return (
                                <div
                                    key={review._id}
                                    className="card border-0 shadow-sm p-3 mb-3"
                                >
                                    <div className="d-flex justify-content-between">
                                        <h5 style={{ color: darkColor }}>
                                            {reviewUser?.name || 'User'}
                                        </h5>

                                        {token && isOwner && (
                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => deleteReview(review._id)}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>

                                    <div style={{
                                        color: '#b79f50',
                                        fontSize: '20px'
                                    }}>
                                        {'★'.repeat(review.rating)}
                                        {'☆'.repeat(5 - review.rating)}
                                    </div>

                                    <p className="mt-2 mb-2">
                                        {review.comment}
                                    </p>

                                    <small className="text-muted">
                                        {review.createdAt
                                            ? new Date(review.createdAt).toLocaleDateString()
                                            : ''}
                                    </small>
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="col-lg-4">
                    <div
                        className="card border-0 shadow-sm p-4"
                        style={{ backgroundColor: '#faf8f5' }}
                    >
                        <h5 className="fw-bold mb-3" style={{ color: darkColor }}>
                            Overall Rating
                        </h5>

                        <h1 className="fw-bold" style={{ color: darkColor }}>
                            {averageRating}
                        </h1>

                        <div style={{
                            color: '#b79f50',
                            fontSize: '25px'
                        }}>
                            {'★'.repeat(Math.round(Number(averageRating)))}
                            {'☆'.repeat(5 - Math.round(Number(averageRating)))}
                        </div>

                        <p className="text-muted mt-2">
                            Based on {reviews.length} reviews
                        </p>

                        <hr />

                        {[5, 4, 3, 2, 1].map((star) => (
                            <div
                                key={star}
                                className="d-flex align-items-center mb-3 gap-2"
                            >
                                <span style={{ color: '#b79f50' }}>
                                    {star} ★
                                </span>

                                <div
                                    className="progress flex-grow-1"
                                    style={{ height: '9px' }}
                                >
                                    <div
                                        className="progress-bar"
                                        style={{
                                            width: `${getPercentage(star)}%`,
                                            backgroundColor: mainColor
                                        }}
                                    />
                                </div>

                                <small className="text-muted">
                                    {Math.round(getPercentage(star))}%
                                </small>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Reviews;
