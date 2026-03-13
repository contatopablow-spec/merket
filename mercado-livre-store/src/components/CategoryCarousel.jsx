import React from 'react'
import PropTypes from 'prop-types'

import { Icon } from 'react-fa'

import CategoryCard from './CategoryCard'

import './CategoryCarousel.css'

export const defaultCategoryCarouselItems = [
    {
        id: 'technology',
        icon: 'mobile',
        image: '',
        title: 'Tecnologia',
        description: 'Smartphones, notebooks e acessorios para renovar seu setup.',
        button: 'Explorar',
        query: 'Tecnologia'
    },
    {
        id: 'fashion',
        icon: 'shopping-bag',
        image: '',
        title: 'Moda',
        description: 'Roupas, calcados e tendencias para atualizar o guarda-roupa.',
        button: 'Comprar',
        query: 'Moda'
    },
    {
        id: 'home',
        icon: 'home',
        image: '',
        title: 'Casa',
        description: 'Itens de cozinha, organizacao e decoracao para todos os ambientes.',
        button: 'Ver mais',
        query: 'Casa'
    },
    {
        id: 'games',
        icon: 'gamepad',
        image: '',
        title: 'Games',
        description: 'Consoles, jogos e perifericos para um setup mais completo.',
        button: 'Descobrir',
        query: 'Games'
    },
    {
        id: 'sports',
        icon: 'soccer-ball-o',
        image: '',
        title: 'Esportes',
        description: 'Acessorios, roupas e equipamentos para treino e lazer.',
        button: 'Conferir',
        query: 'Esportes'
    },
    {
        id: 'beauty',
        icon: 'heartbeat',
        image: '',
        title: 'Beleza',
        description: 'Cuidados pessoais, perfumaria e bem-estar em um so lugar.',
        button: 'Comprar',
        query: 'Beleza'
    },
    {
        id: 'auto',
        icon: 'car',
        image: '',
        title: 'Automotivo',
        description: 'Pecas, acessorios e itens para cuidar do seu carro.',
        button: 'Explorar',
        query: 'Automotivo'
    },
    {
        id: 'gourmet',
        icon: 'cutlery',
        image: '',
        title: 'Cozinha',
        description: 'Utensilios, panelas e pequenos eletros para o dia a dia.',
        button: 'Ver ofertas',
        query: 'Cozinha'
    }
]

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

    const firstCard = viewport.querySelector('.category-carousel-card')
    const track = viewport.querySelector('.category-carousel-track')

    if (!firstCard || !track) {
        return viewport.clientWidth
    }

    return firstCard.getBoundingClientRect().width + getGap(track)
}

export default class CategoryCarousel extends React.Component {
    constructor(props) {
        super(props)

        const items = props.items && props.items.length ? props.items : defaultCategoryCarouselItems

        this.state = {
            canScrollLeft: false,
            canScrollRight: items.length > 6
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
        if (prevProps.items !== this.props.items) {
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

    syncControls() {
        const viewport = this.viewportNode

        if (!viewport) {
            return
        }

        const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
        const nextControls = {
            canScrollLeft: viewport.scrollLeft > 2,
            canScrollRight: viewport.scrollLeft < maxScrollLeft - 2
        }

        if (
            nextControls.canScrollLeft !== this.state.canScrollLeft ||
            nextControls.canScrollRight !== this.state.canScrollRight
        ) {
            this.setState(nextControls)
        }
    }

    handleArrowClick(direction) {
        const viewport = this.viewportNode

        if (!viewport) {
            return
        }

        const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
        const step = getScrollStep(viewport)
        const nextLeft = clamp(viewport.scrollLeft + (step * direction), 0, maxScrollLeft)

        if (typeof viewport.scrollTo === 'function') {
            viewport.scrollTo({
                left: nextLeft,
                behavior: 'smooth'
            })
        } else {
            viewport.scrollLeft = nextLeft
        }

        window.requestAnimationFrame(this.syncControls)
    }

    render() {
        const items = this.props.items && this.props.items.length ? this.props.items : defaultCategoryCarouselItems

        return (
            <section className={'category-carousel-overlap' + (this.props.overlapHero ? '' : ' without-hero')}>
                <div className="category-carousel-shell">
                    <div className="category-carousel-surface">
                        <button
                            type="button"
                            className={'category-carousel-arrow left' + (this.state.canScrollLeft ? '' : ' disabled')}
                            aria-label="Mostrar categoria anterior"
                            disabled={!this.state.canScrollLeft}
                            onClick={() => this.handleArrowClick(-1)}
                        >
                            <Icon name="angle-left" />
                        </button>

                        <div className="category-carousel-clip">
                            <div className="category-carousel-viewport" ref={this.handleViewportRef}>
                                <div className="category-carousel-track">
                                    {
                                        items.map(item => (
                                            <CategoryCard
                                                key={item.id}
                                                item={item}
                                                onAction={this.props.onCardAction}
                                            />
                                        ))
                                    }
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            className={'category-carousel-arrow right' + (this.state.canScrollRight ? '' : ' disabled')}
                            aria-label="Mostrar proxima categoria"
                            disabled={!this.state.canScrollRight}
                            onClick={() => this.handleArrowClick(1)}
                        >
                            <Icon name="angle-right" />
                        </button>
                    </div>
                </div>
            </section>
        )
    }
}

CategoryCarousel.propTypes = {
    items: PropTypes.arrayOf(PropTypes.shape({
        button: PropTypes.string.isRequired,
        description: PropTypes.string.isRequired,
        icon: PropTypes.string.isRequired,
        id: PropTypes.string.isRequired,
        image: PropTypes.string,
        query: PropTypes.string,
        title: PropTypes.string.isRequired
    })),
    onCardAction: PropTypes.func,
    overlapHero: PropTypes.bool
}

CategoryCarousel.defaultProps = {
    items: defaultCategoryCarouselItems,
    onCardAction: function noop() {},
    overlapHero: true
}
