import React from 'react'
import { Icon } from 'react-fa'

import ProductDescription from '../../components/product/ProductDescription'
import ProductPaymentMethods from '../../components/product/ProductPaymentMethods'
import ProductQuestions from '../../components/product/ProductQuestions'
import ProductReviewsSection from '../../components/product/reviews/ProductReviewsSection'
import { CheckoutContext } from '../../context/CheckoutContext'
import { buildApiUrl } from '../../utils/api'
import {
    formatCurrency,
    formatDiscountLabel,
    formatInstallmentLabel,
    parseMoney
} from '../../utils/offerData'

import './Product.css'
import '../../components/product/ProductSections.css'

const ML_ITEM_URL = buildApiUrl('/api/items')

function normalizeCondition(condition) {
    if (condition === 'used') {
        return 'Usado'
    }

    return 'Novo'
}

function toMoneyValue(price) {
    if (!price) {
        return 0
    }

    return Math.round((Number(price.amount || 0) + Number(price.decimals || 0)) * 100) / 100
}

function getInstallments(product) {
    const parsed = parseInt(product && product.installments, 10)

    if (isNaN(parsed) || parsed < 1) {
        return '12'
    }

    return String(parsed)
}

function sanitizeGalleryImages(images, fallbackImage) {
    const nextImages = []

    ;(images || []).forEach(image => {
        if (image && nextImages.indexOf(image) === -1) {
            nextImages.push(image)
        }
    })

    if (fallbackImage && nextImages.indexOf(fallbackImage) === -1) {
        nextImages.unshift(fallbackImage)
    }

    return nextImages.length ? nextImages : (fallbackImage ? [fallbackImage] : [])
}

function getSellerFallback(storeConfig) {
    return {
        seller: storeConfig && storeConfig.storeName ? storeConfig.storeName : 'Loja oficial',
        sellerLogo: storeConfig && storeConfig.logoDataUrl ? storeConfig.logoDataUrl : ''
    }
}

function normalizeLocalProduct(product, storeConfig) {
    const currentPrice = parseMoney(product.currentPrice)
    const originalPrice = parseMoney(product.originalPrice || currentPrice)
    const sellerFallback = getSellerFallback(storeConfig)

    return {
        id: product.id,
        title: product.title,
        picture: product.image,
        gallery: sanitizeGalleryImages(product.gallery, product.image),
        condition: 'new',
        sold_quantity: parseInt(product.sold_quantity, 10) || 0,
        description: product.description || '',
        free_shipping: /gratis/i.test(product.shipping || ''),
        shipping_text: product.shipping || 'Frete gratis',
        currentPrice,
        originalPrice,
        discountPercent: product.discountPercent || '',
        installments: getInstallments(product),
        category: product.category || '',
        seller: product.seller || sellerFallback.seller,
        sellerLogo: product.sellerLogo || sellerFallback.sellerLogo
    }
}

function normalizeApiProduct(item, storeConfig) {
    const sellerFallback = getSellerFallback(storeConfig)

    return {
        id: item.id,
        title: item.title,
        picture: item.picture,
        gallery: sanitizeGalleryImages(item.pictures, item.picture),
        condition: item.condition,
        sold_quantity: item.sold_quantity || 0,
        description: item.description || '',
        free_shipping: !!item.free_shipping,
        shipping_text: item.free_shipping ? 'Frete gratis' : 'Frete a calcular',
        currentPrice: toMoneyValue(item.price),
        originalPrice: 0,
        discountPercent: '',
        installments: '12',
        category: '',
        seller: sellerFallback.seller,
        sellerLogo: sellerFallback.sellerLogo
    }
}

function getConditionLabel(product) {
    const parts = [normalizeCondition(product.condition)]

    if (product.sold_quantity) {
        parts.push(product.sold_quantity + (product.sold_quantity === 1 ? ' vendido' : ' vendidos'))
    } else {
        parts.push('+100 vendidos')
    }

    return parts.join(' | ')
}

const reviewDates = [
    '23 mar. 2024',
    '15 jan. 2024',
    '30 ago. 2025',
    '11 set. 2024',
    '08 fev. 2025'
]

const defaultReviewTexts = [
    'E um produto de excelente qualidade, ontem mesmo ja o instalei e estou muito satisfeito com a qualidade e desempenho.',
    'Boa qualidade e bem silencioso durante a rodagem. Passa seguranca e estabilidade no uso diario.',
    'Otimo custo-beneficio. A entrega foi rapida e o produto chegou exatamente como anunciado.'
]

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

export default class Product extends React.Component {
    static contextType = CheckoutContext

    constructor(props) {
        super(props)

        this.state = {
            loading: true,
            item: null,
            error: '',
            activeImageIndex: 0,
            quantity: '1',
            isQuantityMenuOpen: false
        }

        this.isMountedFlag = false
        this.quantityDropdownNode = null

        this.handleThumbnailSelect = this.handleThumbnailSelect.bind(this)
        this.handleQuantityMenuToggle = this.handleQuantityMenuToggle.bind(this)
        this.handleQuantityOptionSelect = this.handleQuantityOptionSelect.bind(this)
        this.handleDocumentMouseDown = this.handleDocumentMouseDown.bind(this)
        this.setQuantityDropdownNode = this.setQuantityDropdownNode.bind(this)
        this.handleBuyNow = this.handleBuyNow.bind(this)
    }

    componentDidMount() {
        this.isMountedFlag = true
        document.addEventListener('mousedown', this.handleDocumentMouseDown)
        this.loadProduct()
    }

    componentDidUpdate(prevProps) {
        if (
            prevProps.match.params.id !== this.props.match.params.id ||
            prevProps.storeConfig !== this.props.storeConfig
        ) {
            this.loadProduct()
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false
        document.removeEventListener('mousedown', this.handleDocumentMouseDown)
    }

    getItem() {
        return fetch(ML_ITEM_URL + '/' + this.props.match.params.id).then(response => {
            if (!response.ok) {
                throw new Error('Nao foi possivel carregar este produto.')
            }

            return response.json()
        })
    }

    getLocalItem() {
        const products = this.props.storeConfig && this.props.storeConfig.products
            ? this.props.storeConfig.products
            : []

        return products.find(product => product.id === this.props.match.params.id)
    }

    getStoreComments() {
        return this.props.storeConfig && this.props.storeConfig.comments
            ? this.props.storeConfig.comments
            : []
    }

    getSellerInfo(item) {
        const baseName = item && item.seller
            ? item.seller
            : (
                this.props.storeConfig && this.props.storeConfig.storeName
                    ? this.props.storeConfig.storeName
                    : 'LIBERTYMOTOSLTDA'
            )
        const productCount = this.props.storeConfig && this.props.storeConfig.products
            ? this.props.storeConfig.products.length
            : 0
        const soldQuantity = item && item.sold_quantity ? item.sold_quantity : 0

        return {
            name: String(baseName),
            logo: item && item.sellerLogo ? item.sellerLogo : '',
            productCount: '+' + Math.max(productCount * 25, 1000) + ' produtos',
            sales: '+' + Math.max(soldQuantity, 25) + ' vendas',
            reputationSales: '+' + Math.max(Math.ceil(soldQuantity / 5), 25),
            storeSales: '+' + Math.max(Math.ceil(soldQuantity * 2), 50) + ' mil vendas'
        }
    }

    getHighlightItems(item) {
        return [
            'Quantidade de itens: 1',
            'Categoria principal: ' + (item.category || 'Produto especial'),
            'Condicao: ' + normalizeCondition(item.condition),
            'Parcelamento em ate ' + item.installments + 'x sem juros',
            item.free_shipping ? 'Frete gratis para o CEP informado' : 'Entrega sob consulta para a sua regiao'
        ]
    }

    getStockCount(item) {
        const soldQuantity = item && item.sold_quantity ? item.sold_quantity : 0
        return Math.max(50, soldQuantity + 25)
    }

    getGalleryImages(item) {
        return sanitizeGalleryImages(item && item.gallery, item && item.picture)
    }

    getQuantityOptions(item) {
        const maxCount = Math.min(this.getStockCount(item), 6)
        const options = []

        for (let count = 1; count <= maxCount; count += 1) {
            options.push(String(count))
        }

        return options
    }

    handleThumbnailSelect(index) {
        this.setState({ activeImageIndex: index })
    }

    handleQuantityChange(event) {
        this.setState({ quantity: event.target.value })
    }

    handleQuantityMenuToggle() {
        this.setState(prevState => ({
            isQuantityMenuOpen: !prevState.isQuantityMenuOpen
        }))
    }

    handleQuantityOptionSelect(quantity) {
        this.setState({
            quantity: quantity,
            isQuantityMenuOpen: false
        })
    }

    handleDocumentMouseDown(event) {
        if (this.quantityDropdownNode && !this.quantityDropdownNode.contains(event.target)) {
            this.setState({ isQuantityMenuOpen: false })
        }
    }

    setQuantityDropdownNode(node) {
        this.quantityDropdownNode = node
    }

    handleBuyNow() {
        if (!this.state.item || !this.context || typeof this.context.startCheckout !== 'function') {
            return
        }

        this.context.startCheckout(this.state.item, this.state.quantity)
        this.props.history.push('/checkout')
    }

    loadProduct() {
        const localItem = this.getLocalItem()

        this.setState({
            loading: true,
            error: ''
        })

        if (localItem) {
            this.setState({
                item: normalizeLocalProduct(localItem, this.props.storeConfig),
                loading: false,
                error: '',
                activeImageIndex: 0,
                quantity: '1',
                isQuantityMenuOpen: false
            })
            return
        }

        this.getItem().then(({ item }) => {
            if (!this.isMountedFlag) {
                return
            }

            this.setState({
                item: normalizeApiProduct(item, this.props.storeConfig),
                loading: false,
                error: '',
                activeImageIndex: 0,
                quantity: '1',
                isQuantityMenuOpen: false
            })
        }).catch(error => {
            if (!this.isMountedFlag) {
                return
            }

            this.setState({
                item: null,
                loading: false,
                error: error.message || 'Nao foi possivel carregar este produto.'
            })
        })
    }

    buildReviewData(item) {
        const comments = this.getStoreComments()

        if (comments.length) {
            const total = comments.length
            const totalStars = comments.reduce((sum, comment) => sum + (parseInt(comment.stars, 10) || 0), 0)
            const reviews = comments.map((comment, index) => ({
                id: comment.id,
                rating: parseInt(comment.stars, 10) || 0,
                author: comment.name || 'Cliente',
                text: comment.comment,
                date: reviewDates[index % reviewDates.length],
                helpful: Math.max(1, 6 - (index * 2))
            }))

            return {
                average: totalStars / total,
                total,
                breakdown: [5, 4, 3, 2, 1].map(star => {
                    const count = comments.filter(comment => parseInt(comment.stars, 10) === star).length

                    return {
                        label: String(star),
                        percentage: total ? Math.round((count / total) * 100) : 0
                    }
                }),
                photos: reviews.slice(0, 6).map(review => ({
                    src: item.picture,
                    rating: review.rating
                })),
                reviews
            }
        }

        const total = item && item.sold_quantity
            ? Math.max(24, item.sold_quantity * 3)
            : 247

        return {
            average: 4.9,
            total,
            breakdown: [
                { label: '5', percentage: 88 },
                { label: '4', percentage: 68 },
                { label: '3', percentage: 24 },
                { label: '2', percentage: 12 },
                { label: '1', percentage: 6 }
            ],
            photos: [0, 1, 2, 3, 4].map(index => ({
                src: item.picture,
                rating: 5
            })),
            reviews: defaultReviewTexts.map((text, index) => ({
                id: 'default-review-' + index,
                rating: 5,
                author: ['Carlos', 'Fernanda', 'Marcos'][index] || 'Cliente',
                text,
                date: reviewDates[index % reviewDates.length],
                helpful: [6, 2, 4][index] || 1
            }))
        }
    }

    buildCharacteristics() {
        return [
            { label: 'Custo-beneficio', value: 4.5 },
            { label: 'Aderencia', value: 4.4 },
            { label: 'Desempenho', value: 4.3 },
            { label: 'Silencioso', value: 4.2 }
        ]
    }

    renderRatingStars(rating) {
        const stars = []

        for (let index = 0; index < 5; index += 1) {
            stars.push(
                <Icon
                    key={'product-rating-star-' + index}
                    name={getStarIcon(index, rating)}
                />
            )
        }

        return stars
    }

    render() {
        const item = this.state.item
        const hasOriginalPrice = item && item.originalPrice > item.currentPrice
        const canShowDiscount = item && item.discountPercent && parseInt(item.discountPercent, 10) > 0
        const reviewData = item ? this.buildReviewData(item) : null
        const galleryImages = item ? this.getGalleryImages(item) : []
        const activeImage = galleryImages[this.state.activeImageIndex] || (item && item.picture)
        const highlightItems = item ? this.getHighlightItems(item) : []
        const quantityOptions = item ? this.getQuantityOptions(item) : ['1']
        const sellerInfo = item ? this.getSellerInfo(item) : null
        const quantityLabel = this.state.quantity + ' unidade' + (this.state.quantity === '1' ? '' : 's')

        return (
            <section className="product-page">
                {
                    this.state.loading ? (
                        <div className="product-loading">
                            <div className="res-img spinner" />
                        </div>
                    ) : this.state.error ? (
                        <article className="product-empty-state">
                            <h2>Produto indisponivel</h2>
                            <p>{this.state.error}</p>
                        </article>
                    ) : (
                        <div className="product-page-content">
                            <article className="product-panel">
                                <div className="product-gallery-column">
                                    <div className="product-gallery">
                                        <div className="product-gallery-thumbs">
                                            {
                                                galleryImages.map((image, index) => (
                                                    <button
                                                        key={image + '-' + index}
                                                        className={'product-thumb' + (this.state.activeImageIndex === index ? ' is-active' : '')}
                                                        onClick={() => this.handleThumbnailSelect(index)}
                                                        type="button"
                                                    >
                                                        <img alt={item.title + ' miniatura ' + (index + 1)} loading={index === 0 ? 'eager' : 'lazy'} src={image} />
                                                    </button>
                                                ))
                                            }
                                        </div>

                                        <div className="product-hero">
                                            <img alt={item.title} loading="eager" src={activeImage} />
                                        </div>
                                    </div>
                                </div>

                                <section className="product-detail-column">
                                    <div className="product-summary-card">
                                        <button
                                            className="product-brand-link"
                                            onClick={() => this.props.history.push('/items?q=' + encodeURIComponent(sellerInfo.name))}
                                            type="button"
                                        >
                                            Conferir mais produtos da marca {sellerInfo.name}
                                        </button>

                                        <span className="product-condition">{ getConditionLabel(item) }</span>

                                        <div className="product-title-row">
                                            <h1>{ item.title }</h1>
                                            <button className="product-favorite" type="button" aria-label="Salvar produto">
                                                <Icon name="heart-o" />
                                            </button>
                                        </div>

                                        <div className="product-rating-row">
                                            <span className="product-rating-score">{ reviewData.average.toFixed(1) }</span>
                                            <div className="product-rating-stars">
                                                { this.renderRatingStars(reviewData.average) }
                                            </div>
                                            <span className="product-rating-count">({ reviewData.total })</span>
                                        </div>

                                        {
                                            canShowDiscount ? <span className="product-promo-badge">MAIS VENDIDO</span> : null
                                        }

                                        {
                                            hasOriginalPrice ? (
                                                <span className="product-old-price">{ formatCurrency(item.originalPrice) }</span>
                                            ) : null
                                        }

                                        <div className="product-price-row">
                                            <strong>{ formatCurrency(item.currentPrice) }</strong>
                                            {
                                                canShowDiscount ? (
                                                    <span className="product-discount-badge">
                                                        { formatDiscountLabel(item.discountPercent) }
                                                    </span>
                                                ) : null
                                            }
                                        </div>

                                        <p className="product-installments">
                                            { formatInstallmentLabel(item.currentPrice, item.installments) }
                                        </p>

                                        <a className="product-text-button product-payment-link" href="#product-payment-methods">
                                            Ver os meios de pagamento
                                        </a>

                                        <section className="product-highlights">
                                            <h2>O que voce precisa saber sobre este produto</h2>
                                            <ul>
                                                {
                                                    highlightItems.map(highlight => (
                                                        <li key={highlight}>{highlight}</li>
                                                    ))
                                                }
                                            </ul>

                                            <a className="product-characteristics-link" href="#product-description">
                                                Ver caracteristicas
                                            </a>
                                        </section>
                                    </div>
                                </section>

                                <aside className="product-buy-column">
                                    <div className="product-purchase-stack">
                                        <div className="product-buy-card">
                                            <section className="product-side-card product-shipping-card" id="product-shipping-card">
                                                <div className="product-side-card-icon">
                                                    <Icon name="truck" />
                                                </div>
                                                <div className="product-shipping-content">
                                                    <span className="product-shipping-badge">Frete gratis acima de R$ 19</span>

                                                    <div className="product-shipping-primary">
                                                        <div className="product-shipping-arrival">
                                                            Chegara <span className="product-green-text">gratis amanha</span> por ser sua primeira compra
                                                        </div>

                                                        <div className="product-shipping-timer">
                                                            Comprando dentro das proximas{' '}
                                                            <strong>19 h 48 min</strong>
                                                        </div>
                                                    </div>

                                                    <a className="product-shipping-details" href="#product-shipping-card">
                                                        Mais detalhes e formas de entrega
                                                    </a>

                                                    <div className="product-pickup-block">
                                                        <div className="product-pickup-title">
                                                            Retire <span className="product-green-text">gratis</span> a partir de amanha em uma agencia Mercado Livre
                                                        </div>

                                                        <div className="product-shipping-timer">
                                                            Comprando dentro das proximas{' '}
                                                            <strong>19 h 48 min</strong>
                                                        </div>

                                                        <a className="product-pickup-map" href="#product-shipping-card">
                                                            Ver no mapa
                                                        </a>
                                                    </div>

                                                    <div className="product-stock-block">
                                                        <p className="product-stock">Estoque disponivel</p>
                                                        <p className="product-fulfillment">
                                                            Armazenado e enviado pelo{' '}
                                                            <span className="product-full-badge">FULL</span>
                                                        </p>

                                                        <div className="product-quantity-row">
                                                            <span className="product-quantity-label">Quantidade:</span>
                                                            <div className="product-quantity-dropdown" ref={this.setQuantityDropdownNode}>
                                                                <button
                                                                    aria-expanded={this.state.isQuantityMenuOpen}
                                                                    className="product-quantity-button"
                                                                    onClick={this.handleQuantityMenuToggle}
                                                                    type="button"
                                                                >
                                                                    <span>{quantityLabel}</span>
                                                                    <span className="product-quantity-arrow">▾</span>
                                                                </button>

                                                                {
                                                                    this.state.isQuantityMenuOpen ? (
                                                                        <div className="product-quantity-menu" role="menu">
                                                                            {
                                                                                quantityOptions.map(option => (
                                                                                    <button
                                                                                        className={
                                                                                            'product-quantity-option' +
                                                                                            (this.state.quantity === option ? ' is-selected' : '')
                                                                                        }
                                                                                        key={option}
                                                                                        onClick={() => this.handleQuantityOptionSelect(option)}
                                                                                        type="button"
                                                                                    >
                                                                                        {option} unidade{option === '1' ? '' : 's'}
                                                                                    </button>
                                                                                ))
                                                                            }
                                                                        </div>
                                                                    ) : null
                                                                }
                                                            </div>
                                                            <span className="product-available-stock">
                                                                (+{ this.getStockCount(item) } disponiveis)
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </section>

                                            <div className="product-actions">
                                                <button className="product-buy primary" onClick={this.handleBuyNow} type="button">
                                                    Comprar agora
                                                </button>
                                                <button className="product-buy secondary" type="button">
                                                    Adicionar ao carrinho
                                                </button>
                                            </div>

                                            <section className="product-store-summary">
                                                {
                                                    sellerInfo.logo ? (
                                                        <div className="product-store-logo">
                                                            <img alt={sellerInfo.name} src={sellerInfo.logo} />
                                                        </div>
                                                    ) : null
                                                }
                                                <div className="product-store-copy">
                                                    <span>Loja oficial</span>
                                                    <strong>
                                                        {sellerInfo.name}
                                                        <Icon name="check-circle" />
                                                    </strong>
                                                    <p>{sellerInfo.storeSales}</p>
                                                </div>
                                            </section>

                                            <section className="product-side-card product-protection-card">
                                                <div className="product-side-card-icon product-side-card-icon--neutral">
                                                    <Icon name="shield" />
                                                </div>
                                                <div>
                                                    <h3>Compra garantida</h3>
                                                    <p>Receba o produto que esta esperando ou devolvemos o seu dinheiro.</p>
                                                    <p className="product-side-muted">Garantia do vendedor: 30 dias.</p>
                                                </div>
                                            </section>
                                        </div>

                                        <section className="product-seller-card">
                                            <div className="product-seller-card-header">
                                                {
                                                    sellerInfo.logo ? (
                                                        <div className="product-seller-logo">
                                                            <img alt={sellerInfo.name} src={sellerInfo.logo} />
                                                        </div>
                                                    ) : null
                                                }
                                                <div className="product-seller-title-group">
                                                    <span className="product-seller-eyebrow">Vendido por</span>
                                                    <h3>{ sellerInfo.name }</h3>
                                                    <p className="product-seller-count">{ sellerInfo.productCount }</p>
                                                </div>
                                            </div>

                                            <div className="product-seller-reputation" aria-hidden="true">
                                                <span className="product-seller-segment weak" />
                                                <span className="product-seller-segment fair" />
                                                <span className="product-seller-segment regular" />
                                                <span className="product-seller-segment good" />
                                                <span className="product-seller-segment excellent" />
                                            </div>

                                            <div className="product-seller-metrics">
                                                <div className="product-seller-metric">
                                                    <strong>{ sellerInfo.reputationSales }</strong>
                                                    <span>Vendas</span>
                                                </div>
                                                <div className="product-seller-metric">
                                                    <Icon name="commenting-o" />
                                                    <span>Bom atendimento</span>
                                                </div>
                                                <div className="product-seller-metric">
                                                    <Icon name="clock-o" />
                                                    <span>Entrega no prazo</span>
                                                </div>
                                            </div>

                                            <button
                                                className="product-seller-button"
                                                onClick={() => this.props.history.push('/items?q=' + encodeURIComponent(item.category || item.title))}
                                                type="button"
                                            >
                                                Ver mais produtos do vendedor
                                            </button>
                                        </section>

                                        <ProductPaymentMethods />
                                    </div>
                                </aside>

                                <div className="product-details-column product-info-stack">
                                    <ProductDescription description={item.description} sectionId="product-description" />
                                    <ProductQuestions productId={item.id} />
                                    <ProductReviewsSection
                                        average={reviewData.average}
                                        breakdown={reviewData.breakdown}
                                        characteristics={this.buildCharacteristics()}
                                        photos={reviewData.photos}
                                        reviews={reviewData.reviews}
                                        total={reviewData.total}
                                    />
                                </div>
                            </article>
                        </div>
                    )
                }
            </section>
        )
    }
}
