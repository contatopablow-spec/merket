import React from 'react'
import PropTypes from 'prop-types'

import StarRating from './StarRating'

export default function CharacteristicsRating(props) {
    return (
        <div className="market-characteristics">
            <h3>Avaliacao de caracteristicas</h3>
            <div className="market-characteristics-list">
                {
                    props.items.map(item => (
                        <div key={item.label} className="market-characteristic-row">
                            <span>{item.label}</span>
                            <StarRating compact rating={item.value} />
                        </div>
                    ))
                }
            </div>
        </div>
    )
}

CharacteristicsRating.propTypes = {
    items: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string.isRequired,
        value: PropTypes.number.isRequired
    }))
}

CharacteristicsRating.defaultProps = {
    items: []
}
