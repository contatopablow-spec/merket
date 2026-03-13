import React from 'react'
import PropTypes from 'prop-types'
import { Icon } from 'react-fa'

function getStarIcon(position, rating) {
    const delta = rating - position

    if (delta >= 1) {
        return 'star'
    }

    if (delta >= 0.5) {
        return 'star-half-o'
    }

    return 'star-o'
}

export default function StarRating(props) {
    const stars = []

    for (let index = 0; index < props.max; index += 1) {
        stars.push(
            <Icon
                key={'rating-star-' + index}
                className={'market-star' + (getStarIcon(index, props.rating) !== 'star-o' ? ' filled' : '')}
                name={getStarIcon(index, props.rating)}
            />
        )
    }

    return (
        <div className={'market-stars' + (props.compact ? ' compact' : '')}>
            {stars}
        </div>
    )
}

StarRating.propTypes = {
    compact: PropTypes.bool,
    max: PropTypes.number,
    rating: PropTypes.number
}

StarRating.defaultProps = {
    compact: false,
    max: 5,
    rating: 0
}
