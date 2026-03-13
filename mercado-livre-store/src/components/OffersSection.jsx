import React from 'react'
import PropTypes from 'prop-types'

import { Icon } from 'react-fa'
import ProductCard from './ProductCard'

import {
    defaultFeaturedOffer,
    defaultOffers,
    formatCurrency,
    formatDiscountLabel,
    formatInstallmentLabel
} from '../utils/offerData'

import './OffersSection.css'

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max)
}

function getGap(node) {
    if (!node) {
        return 0
    }

    const styles = window.getComputedStyle(node)
    const gap = parseFloat(styles.columnGap || styles.gap || '0')

    return isNaN(gap) ? 0 : gap
}

function getScrollStep(viewport) {
    if (!viewport) {
        return 0
    }

    const firstCard = viewport.querySelector('.product-card')
    const track = viewport.querySelector('.offers-track')

    if (!firstCard || !track) {
        return viewport.clientWidth
    }

    return firstCard.getBoundingClientRect().width + getGap(track)
}

export default class OffersSection extends React.Component {
    constructor(props) {
        super(props)

        const products = Array.isArray(props.products) ? props.products : defaultOffers

        this.state = {
            canScrollLeft: false,
            canScrollRight: products.length > 4
        }

        this.viewportNode = null

        this.handleViewportRef = this.handleViewportRef.bind(this)
        this.handleArrowClick = this.handleArrowClick.bind(this)
        this.syncControls = this.syncControls.bind(this)
    }

    componentDidMount() {
        window.addEventListener('resize', this.syncControls)
        this.syncControls()
    }

    componentDidUpdate(prevProps) {
        if (prevProps.products !== this.props.products) {
            this.syncControls()
        }
    }

    componentWillUnmount() {
        if (this.viewportNode) {
            this.viewportNode.removeEventListener('scroll', this.syncControls)
        }

        window.removeEventListener('resize', this.syncControls)
    }

    handleViewportRef(node) {
        if (this.viewportNode === node) {
            return
        }

        if (this.viewportNode) {
            this.viewportNode.removeEventListener('scroll', this.syncControls)
        }

        this.viewportNode = node

        if (this.viewportNode) {
            this.viewportNode.addEventListener('scroll', this.syncControls)
            this.syncControls()
        }
    }

    handleArrowClick(direction) {
        const viewport = this.viewportNode

        if (!viewport) {
            return
        }

        const currentLeft = viewport.scrollLeft
        const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
        const nextLeft = clamp(currentLeft + (getScrollStep(viewport) * direction), 0, maxScrollLeft)
        const delta = nextLeft - currentLeft

        if (!delta) {
            return
        }

        if (typeof viewport.scrollBy === 'function') {
            viewport.scrollBy({
                left: delta,
                behavior: 'smooth'
            })
        } else {
            viewport.scrollLeft = nextLeft
        }

        window.requestAnimationFrame(this.syncControls)
    }

    syncControls() {
        const viewport = this.viewportNode

        if (!viewport) {
            return
        }

        const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
        const nextState = {
            canScrollLeft: viewport.scrollLeft > 2,
            canScrollRight: viewport.scrollLeft < maxScrollLeft - 2
        }

        if (
            nextState.canScrollLeft !== this.state.canScrollLeft ||
            nextState.canScrollRight !== this.state.canScrollRight
        ) {
            this.setState(nextState)
        }
    }

    render() {
        const products = Array.isArray(this.props.products) ? this.props.products : defaultOffers
        const featuredProduct = this.props.featuredProduct === undefined ? defaultFeaturedOffer : this.props.featuredProduct
        const carouselProducts = products

        return (
            <section className="offers-section">
                <div className="offers-shell">
                    <div className="offers-layout">
                        {
                            featuredProduct ? (
                                <article
                                    className="offers-featured-card"
                                    data-testid="offers-featured-card"
                                    onClick={() => this.props.onProductSelect(featuredProduct)}
                                >
                                    <span className="offers-featured-label">Oferta do dia</span>
                                    <div className="offers-featured-image-wrap">
                                        <img src={featuredProduct.image} alt={featuredProduct.title} />
                                    </div>
                                    <div className="offers-featured-copy">
                                        <h3>{featuredProduct.title}</h3>
                                        <span className="offers-old-price">{formatCurrency(featuredProduct.originalPrice)}</span>
                                        <div className="offers-price-row">
                                            <strong>{formatCurrency(featuredProduct.currentPrice)}</strong>
                                            <span className="offers-discount-badge">{formatDiscountLabel(featuredProduct.discountPercent)}</span>
                                        </div>
                                        <p className="offers-installment">{formatInstallmentLabel(featuredProduct.currentPrice, featuredProduct.installments)}</p>
                                        <p className="offers-shipping">
                                            <Icon name="truck" />
                                            {featuredProduct.shipping}
                                        </p>
                                    </div>
                                </article>
                            ) : (
                                <article className="offers-featured-card" data-testid="offers-featured-card">
                                    <span className="offers-featured-label">Oferta do dia</span>
                                    <div className="offers-empty-state">Escolha um produto no admin para destacar aqui.</div>
                                </article>
                            )
                        }

                        <section className="offers-carousel-panel">
                            <div className="offers-panel-header">
                                <div>
                                    <span className="offers-panel-eyebrow">Ofertas</span>
                                    <h2>Selecao do dia</h2>
                                </div>
                            </div>

                            <div className="offers-carousel-surface">
                                <button
                                    type="button"
                                    className={'offers-arrow left' + (this.state.canScrollLeft ? '' : ' disabled')}
                                    aria-label="Mostrar oferta anterior"
                                    disabled={!this.state.canScrollLeft}
                                    onClick={() => this.handleArrowClick(-1)}
                                >
                                    <Icon name="angle-left" />
                                </button>

                                <div className="offers-clip">
                                    <div className="offers-viewport" ref={this.handleViewportRef}>
                                        <div className="offers-track">
                                            {
                                                carouselProducts.length ? (
                                                    carouselProducts.map(product => (
                                                        <ProductCard
                                                            key={product.id}
                                                            className="offers-product-card"
                                                            onClick={() => this.props.onProductSelect(product)}
                                                            product={product}
                                                            testId="offers-product-card"
                                                        />
                                                    ))
                                                ) : (
                                                    <div className="offers-empty-state">Selecione produtos no admin para montar o carrossel.</div>
                                                )
                                            }
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className={'offers-arrow right' + (this.state.canScrollRight ? '' : ' disabled')}
                                    aria-label="Mostrar proxima oferta"
                                    disabled={!this.state.canScrollRight}
                                    onClick={() => this.handleArrowClick(1)}
                                >
                                    <Icon name="angle-right" />
                                </button>
                            </div>
                        </section>
                    </div>
                </div>
            </section>
        )
    }
}

OffersSection.propTypes = {
    featuredProduct: PropTypes.shape({
        discountPercent: PropTypes.string.isRequired,
        id: PropTypes.string.isRequired,
        image: PropTypes.string.isRequired,
        installments: PropTypes.string.isRequired,
        originalPrice: PropTypes.string.isRequired,
        currentPrice: PropTypes.string.isRequired,
        query: PropTypes.string,
        shipping: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired
    }),
    onProductSelect: PropTypes.func,
    products: PropTypes.arrayOf(PropTypes.shape({
        discountPercent: PropTypes.string.isRequired,
        id: PropTypes.string.isRequired,
        image: PropTypes.string.isRequired,
        installments: PropTypes.string.isRequired,
        originalPrice: PropTypes.string.isRequired,
        currentPrice: PropTypes.string.isRequired,
        query: PropTypes.string,
        shipping: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired
    }))
}

OffersSection.defaultProps = {
    featuredProduct: defaultFeaturedOffer,
    onProductSelect: function noop() {},
    products: defaultOffers
}
