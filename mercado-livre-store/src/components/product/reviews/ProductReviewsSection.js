import React from 'react'
import PropTypes from 'prop-types'

import CharacteristicsRating from './CharacteristicsRating'
import HighlightedReviews from './HighlightedReviews'
import RatingBars from './RatingBars'
import RatingSummary from './RatingSummary'
import ReviewFilters from './ReviewFilters'
import ReviewPhotosCarousel from './ReviewPhotosCarousel'

import './Reviews.css'

export default function ProductReviewsSection(props) {
    return (
        <section className="product-info-card market-reviews-section">
            <h2 className="product-section-title">Opinioes do produto</h2>

            <div className="market-reviews-grid">
                <div className="market-reviews-left">
                    <RatingSummary average={props.average} total={props.total} />
                    <RatingBars items={props.breakdown} />
                    <CharacteristicsRating items={props.characteristics} />
                </div>

                <div className="market-reviews-right">
                    <ReviewPhotosCarousel photos={props.photos} />
                    <ReviewFilters />
                    <HighlightedReviews reviews={props.reviews} total={props.total} />
                </div>
            </div>
        </section>
    )
}

ProductReviewsSection.propTypes = {
    average: PropTypes.number,
    breakdown: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string.isRequired,
        percentage: PropTypes.number.isRequired
    })),
    characteristics: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string.isRequired,
        value: PropTypes.number.isRequired
    })),
    photos: PropTypes.arrayOf(PropTypes.shape({
        rating: PropTypes.number.isRequired,
        src: PropTypes.string.isRequired
    })),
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

ProductReviewsSection.defaultProps = {
    average: 0,
    breakdown: [],
    characteristics: [],
    photos: [],
    reviews: [],
    total: 0
}
