import React from 'react'
import PropTypes from 'prop-types'

import { Icon } from 'react-fa'

import './CategoryCard.css'

export default function CategoryCard(props) {
    const { item, onAction } = props

    function handleDescriptionWheel(ev) {
        const node = ev.currentTarget
        const nextScrollTop = node.scrollTop + ev.deltaY
        const maxScrollTop = node.scrollHeight - node.clientHeight

        if (maxScrollTop <= 0) {
            return
        }

        if (
            (ev.deltaY > 0 && node.scrollTop < maxScrollTop) ||
            (ev.deltaY < 0 && node.scrollTop > 0)
        ) {
            ev.preventDefault()
            ev.stopPropagation()
            node.scrollTop = Math.max(0, Math.min(nextScrollTop, maxScrollTop))
        }
    }

    return (
        <article className="category-carousel-card" data-testid="category-carousel-card">
            <div className="category-carousel-image-container">
                {
                    item.image ? (
                        <img src={item.image} alt={item.title} />
                    ) : (
                        <div className="category-carousel-icon" aria-hidden="true">
                            <Icon name={item.icon} />
                        </div>
                    )
                }
            </div>

            <div className="category-carousel-content">
                <h3 className="category-carousel-title">{item.title}</h3>
                <p className="category-carousel-description" onWheel={handleDescriptionWheel}>
                    {item.description}
                </p>
            </div>

            <button
                type="button"
                className="category-carousel-button"
                onClick={() => onAction(item)}
            >
                {item.button}
            </button>
        </article>
    )
}

CategoryCard.propTypes = {
    item: PropTypes.shape({
        button: PropTypes.string.isRequired,
        description: PropTypes.string.isRequired,
        icon: PropTypes.string.isRequired,
        id: PropTypes.string.isRequired,
        image: PropTypes.string,
        query: PropTypes.string,
        title: PropTypes.string.isRequired
    }).isRequired,
    onAction: PropTypes.func
}

CategoryCard.defaultProps = {
    onAction: function noop() {}
}
