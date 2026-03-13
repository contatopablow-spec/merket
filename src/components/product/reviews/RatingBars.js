import React from 'react'
import PropTypes from 'prop-types'
import { Icon } from 'react-fa'

export default function RatingBars(props) {
    return (
        <div className="market-rating-bars">
            {
                props.items.map(item => (
                    <div key={item.label} className="market-rating-bar-row">
                        <div className="market-rating-bar-fill">
                            <div style={{ width: item.percentage + '%' }} />
                        </div>
                        <span className="market-rating-bar-label">
                            {item.label}
                            <Icon name="star" />
                        </span>
                    </div>
                ))
            }
        </div>
    )
}

RatingBars.propTypes = {
    items: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string.isRequired,
        percentage: PropTypes.number.isRequired
    }))
}

RatingBars.defaultProps = {
    items: []
}
