import React from 'react'
import PropTypes from 'prop-types'

import { Icon } from 'react-fa'
import { Link } from 'react-router-dom'

import ProductCard from './ProductCard'

import './CategoryProductSection.css'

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

    const firstCard = viewport.querySelector('.category-product-card')

    if (!firstCard) {
        return viewport.clientWidth
    }

    return firstCard.getBoundingClientRect().width + getGap(viewport)
}

export default class CategoryProductSection extends React.Component {
    constructor(props) {
        super(props)

        const products = props.products || []

        this.state = {
            canScrollLeft: false,
            canScrollRight: products.length > 6
        }

        this.trackNode = null

        this.handleTrackRef = this.handleTrackRef.bind(this)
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
        if (this.trackNode) {
            this.trackNode.removeEventListener('scroll', this.syncControls)
        }

        window.removeEventListener('resize', this.syncControls)
    }

    handleTrackRef(node) {
        if (this.trackNode === node) {
            return
        }

        if (this.trackNode) {
            this.trackNode.removeEventListener('scroll', this.syncControls)
        }

        this.trackNode = node

        if (this.trackNode) {
            this.trackNode.addEventListener('scroll', this.syncControls)
            this.syncControls()
        }
    }

    handleArrowClick(direction) {
        const viewport = this.trackNode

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
        const viewport = this.trackNode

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
        const category = this.props.category
        const products = this.props.products || []

        return (
            <section className="category-product-section">
                <header className="category-product-header">
                    <h2>Mais vendidos da semana em {category.name}</h2>
                    <Link className="category-product-link" to={'/items?q=' + encodeURIComponent(category.name)}>
                        Ir para Mais vendidos
                    </Link>
                </header>

                {
                    products.length ? (
                        <div className="category-product-carousel">
                            <div className="category-product-surface">
                                <button
                                    type="button"
                                    className={'category-product-arrow left' + (this.state.canScrollLeft ? '' : ' disabled')}
                                    aria-label={'Mostrar produtos anteriores de ' + category.name}
                                    disabled={!this.state.canScrollLeft}
                                    onClick={() => this.handleArrowClick(-1)}
                                >
                                    <Icon name="angle-left" />
                                </button>

                                <div className="category-product-clip">
                                    <div className="category-product-track" ref={this.handleTrackRef}>
                                        {
                                            products.map(product => (
                                                <ProductCard
                                                    key={product.id}
                                                    className="category-product-card"
                                                    onClick={() => this.props.onProductSelect(product)}
                                                    product={product}
                                                />
                                            ))
                                        }
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className={'category-product-arrow right' + (this.state.canScrollRight ? '' : ' disabled')}
                                    aria-label={'Mostrar mais produtos de ' + category.name}
                                    disabled={!this.state.canScrollRight}
                                    onClick={() => this.handleArrowClick(1)}
                                >
                                    <Icon name="angle-right" />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="category-product-empty">
                            Nenhum produto foi vinculado a {category.name} ainda.
                        </div>
                    )
                }
            </section>
        )
    }
}

CategoryProductSection.propTypes = {
    category: PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired
    }).isRequired,
    onProductSelect: PropTypes.func,
    products: PropTypes.arrayOf(PropTypes.shape({
        category: PropTypes.string,
        currentPrice: PropTypes.string.isRequired,
        discountPercent: PropTypes.string.isRequired,
        id: PropTypes.string.isRequired,
        image: PropTypes.string.isRequired,
        installments: PropTypes.string.isRequired,
        originalPrice: PropTypes.string.isRequired,
        shipping: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired
    }))
}

CategoryProductSection.defaultProps = {
    onProductSelect: function noop() {},
    products: []
}
