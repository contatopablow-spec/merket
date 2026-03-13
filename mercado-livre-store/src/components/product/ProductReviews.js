import React from 'react'
import PropTypes from 'prop-types'
import { Icon } from 'react-fa'

function renderStars(value) {
    const roundedValue = Math.round(value)
    const stars = []

    for (let index = 0; index < 5; index += 1) {
        stars.push(
            <Icon
                key={'star-' + index}
                className={'product-star' + (index < roundedValue ? ' filled' : '')}
                name={index < roundedValue ? 'star' : 'star-o'}
            />
        )
    }

    return stars
}

export default function ProductReviews(props) {
    return (
        <section className="product-info-card">
            <h2 className="product-section-title">Opinioes do produto</h2>

            <div className="product-reviews-layout">
                <div className="product-reviews-summary">
                    <div className="product-reviews-score-row">
                        <strong>{props.average.toFixed(1)}</strong>
                        <div>
                            <div className="product-stars-row">{renderStars(props.average)}</div>
                            <span className="product-reviews-count">{props.total} avaliacoes</span>
                        </div>
                    </div>

                    <div className="product-reviews-bars">
                        {
                            props.breakdown.map(item => (
                                <div key={item.label} className="product-review-bar-row">
                                    <span className="product-review-label">
                                        {item.label}
                                        <Icon name="star" />
                                    </span>
                                    <div className="product-review-bar">
                                        <div style={{ width: item.percentage + '%' }} />
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                </div>

                <div className="product-reviews-photos">
                    <h3>Opinioes com fotos</h3>
                    <div className="product-review-photo-grid">
                        {
                            props.photos.map((photo, index) => (
                                <div key={photo + index} className="product-review-photo">
                                    <img alt={'Foto de avaliacao ' + (index + 1)} src={photo} />
                                </div>
                            ))
                        }
                    </div>

                    <div className="product-review-highlights">
                        {
                            props.highlights.map(highlight => (
                                <span key={highlight} className="product-review-highlight">
                                    {highlight}
                                </span>
                            ))
                        }
                    </div>
                </div>
            </div>
        </section>
    )
}

ProductReviews.propTypes = {
    average: PropTypes.number,
    breakdown: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string.isRequired,
        percentage: PropTypes.number.isRequired
    })),
    highlights: PropTypes.arrayOf(PropTypes.string),
    photos: PropTypes.arrayOf(PropTypes.string),
    total: PropTypes.number
}

ProductReviews.defaultProps = {
    average: 4.9,
    breakdown: [],
    highlights: [],
    photos: [],
    total: 0
}
