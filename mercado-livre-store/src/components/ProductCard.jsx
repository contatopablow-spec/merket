import React from 'react'
import PropTypes from 'prop-types'

import {
    formatCurrency,
    formatDiscountLabel,
    formatInstallmentLabel
} from '../utils/offerData'

import './ProductCard.css'

export default function ProductCard(props) {
    const {
        className,
        product,
        onClick,
        testId
    } = props

    return (
        <article
            className={'product-card' + (className ? ' ' + className : '')}
            data-testid={testId || undefined}
            onClick={onClick}
        >
            <div className="product-card-image-wrap">
                <img className="product-card-image" src={product.image} alt={product.title} />
                <span className="product-card-discount">{formatDiscountLabel(product.discountPercent)}</span>
            </div>
            <div className="product-card-copy">
                <h3>{product.title}</h3>
                <span className="product-card-old-price">{formatCurrency(product.originalPrice)}</span>
                <strong>{formatCurrency(product.currentPrice)}</strong>
                <p className="product-card-installment">{formatInstallmentLabel(product.currentPrice, product.installments)}</p>
                <p className="product-card-shipping">{product.shipping}</p>
            </div>
        </article>
    )
}

ProductCard.propTypes = {
    className: PropTypes.string,
    onClick: PropTypes.func,
    product: PropTypes.shape({
        discountPercent: PropTypes.string.isRequired,
        id: PropTypes.string,
        image: PropTypes.string.isRequired,
        installments: PropTypes.string.isRequired,
        originalPrice: PropTypes.string.isRequired,
        currentPrice: PropTypes.string.isRequired,
        shipping: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired
    }).isRequired,
    testId: PropTypes.string
}

ProductCard.defaultProps = {
    className: '',
    onClick: function noop() {},
    testId: ''
}
