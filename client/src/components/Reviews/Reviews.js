
import React, { useState, useEffect } from 'react';

function Reviews() {
    const [reviews, setReviews] = useState(() => {
        const savedReviews = localStorage.getItem('reviews');
        return savedReviews ? JSON.parse(savedReviews) : [];
    });

    const [name, setName] = useState('');
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    useEffect(() => {
        localStorage.setItem('reviews', JSON.stringify(reviews));
    }, [reviews]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const newReview = {
            id: Date.now(),
            name,
            rating,
            comment,
            date: new Date().toLocaleDateString()
        };

        setReviews([...reviews, newReview]);

        setName('');
        setRating(0);
        setComment('');
    };

    const deleteReview = (id) => {
        setReviews(reviews.filter((review) => review.id !== id));
    };

    const averageRating = reviews.length
        ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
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
         <div className="row mt-4">
             <div className="col-lg-8">
              <h4 className="mb-4" style={{ color: darkColor }}>
                        {reviews.length} Reviews</h4>
                 <div className="card border-0 shadow-sm p-4 mb-4">
                  <h5 className="mb-3" style={{ color: darkColor }}>
                            Share Your Experience </h5>                       
                 <form onSubmit={handleSubmit}>
                 <input
                                type="text"
                                className="form-control mb-3"
                                placeholder="Your Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required />                  
                   <label className="mb-2">Your Rating</label>
                     <div className="mb-3">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <span
                                        key={star}
                                        onClick={() => setRating(star)}
                                        style={{
                                            fontSize: '30px',
                                            cursor: 'pointer',
                                            color: star <= rating ? '#b79f50' : '#ddd',
                                            marginRight: '5px'  }}   > ★
                                    </span> ))}   </div>                                                     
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
                                disabled={rating === 0}
                            >
                                Submit Review
                            </button>

                        </form>
                    </div>

                    <h4 className="mb-3" style={{ color: darkColor }}>
                        Customer Reviews
                    </h4>

                    {reviews.length === 0 ? (
                        <p className="text-muted">
                            No reviews yet. Be the first to share your experience!
                        </p>
                    ) : (
                        reviews.map((review) => (
                            <div
                                key={review.id}
                                className="card border-0 shadow-sm p-3 mb-3"
                            >

                                <div className="d-flex justify-content-between">

                                    <h5 style={{ color: darkColor }}>
                                        {review.name}
                                    </h5>

                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => deleteReview(review.id)}
                                    >
                                        Delete
                                    </button>

                                </div>

                                <div style={{ color: '#b79f50', fontSize: '20px' }}>
                                    {'★'.repeat(review.rating)}
                                    {'☆'.repeat(5 - review.rating)}
                                </div>

                                <p className="mt-2 mb-2">
                                    {review.comment}
                                </p>

                                <small className="text-muted">
                                    {review.date}
                                </small>

                            </div>
                        ))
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

                        <div style={{ color: '#b79f50', fontSize: '25px' }}>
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

                                <span style={{ color: '#b79f50' }}>{star} ★</span>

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
