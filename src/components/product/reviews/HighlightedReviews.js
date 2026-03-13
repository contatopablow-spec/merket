import React from 'react'
import PropTypes from 'prop-types'

import ReviewCard from './ReviewCard'

export default function HighlightedReviews(props) {
    return (
        <div className="market-highlighted-reviews">
            <header>
                <h3>Opinioes em destaque</h3>
                <span>{props.total} comentarios</span>
            </header>

            <div className="market-highlighted-reviews-list">
                {
                    props.reviews.map(review => (
                        <ReviewCard key={review.id} review={review} />
                    ))
                }
            </div>
        </div>
    )
}

HighlightedReviews.propTypes = {
    reviews: PropTypes.arrayOf(PropTypes.shape({
        author: PropTypes.string.isRequired,
        date: PropTypes.string.isRequired,
        helpful: PropTypes.number.isRequired,
        id: PropTypes.string.isRequired,
        rating: PropTypes.number.isRequired,
        text: PropTypes.string.isRequired
    })),
    total: PropTypes.number
}

HighlightedReviews.defaultProps = {
    reviews: [],
    total: 0
}
