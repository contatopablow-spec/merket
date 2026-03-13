import React from 'react'
import PropTypes from 'prop-types'

import StarRating from './StarRating'

export default function RatingSummary(props) {
    return (
        <div className="market-rating-summary">
            <strong>{props.average.toFixed(1)}</strong>
            <div>
                <StarRating rating={props.average} />
                <span>{props.total} avaliacoes</span>
            </div>
        </div>
    )
}

RatingSummary.propTypes = {
    average: PropTypes.number,
    total: PropTypes.number
}

RatingSummary.defaultProps = {
    average: 0,
    total: 0
}
