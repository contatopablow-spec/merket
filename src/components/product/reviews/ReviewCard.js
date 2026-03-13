import React from 'react'
import PropTypes from 'prop-types'
import { Icon } from 'react-fa'

import StarRating from './StarRating'

export default function ReviewCard(props) {
    const review = props.review

    return (
        <article className="market-review-card">
            <div className="market-review-card-header">
                <StarRating compact rating={review.rating} />
                <span>{review.date}</span>
            </div>
            <strong className="market-review-author">{review.author}</strong>
            <p>{review.text}</p>
            <button className="market-review-helpful" type="button">
                <span>E util</span>
                <Icon name="thumbs-o-up" />
                <span>{review.helpful}</span>
            </button>
        </article>
    )
}

ReviewCard.propTypes = {
    review: PropTypes.shape({
        author: PropTypes.string.isRequired,
        date: PropTypes.string.isRequired,
        helpful: PropTypes.number.isRequired,
        id: PropTypes.string.isRequired,
        rating: PropTypes.number.isRequired,
        text: PropTypes.string.isRequired
    }).isRequired
}
