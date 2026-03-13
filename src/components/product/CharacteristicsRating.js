import React from 'react'
import PropTypes from 'prop-types'
import { Icon } from 'react-fa'

function renderStars(value) {
    const roundedValue = Math.round(value)
    const stars = []

    for (let index = 0; index < 5; index += 1) {
        stars.push(
            <Icon
                key={'characteristic-star-' + index}
                className={'product-star' + (index < roundedValue ? ' filled' : '')}
                name={index < roundedValue ? 'star' : 'star-o'}
            />
        )
    }

    return stars
}

export default function CharacteristicsRating(props) {
    return (
        <section className="product-info-card">
            <h2 className="product-section-title">Avaliacao de caracteristicas</h2>

            <div className="product-characteristics-list">
                {
                    props.items.map(item => (
                        <div key={item.label} className="product-characteristic-row">
                            <span>{item.label}</span>
                            <div className="product-stars-row">{renderStars(item.value)}</div>
                        </div>
                    ))
                }
            </div>
        </section>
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
