import React from 'react'

import {
    formatCurrency,
    formatDiscountLabel,
    formatInstallmentLabel,
    formatSavingsLabel,
    normalizeOffer,
    sortOffersByDiscount
} from '../../utils/offerData'
import { uploadStoreImage } from '../../utils/storeMedia'

import './Admin.css'

const tabs = [
    { id: 'store', label: 'Loja' },
    { id: 'carousel', label: 'Carrossel' },
    { id: 'products', label: 'Produtos' },
    { id: 'payment', label: 'Pagamento' },
    { id: 'comments', label: 'Comentarios' },
    { id: 'featured-offer', label: 'Oferta do dia' },
    { id: 'offers', label: 'Selecao do dia' },
    { id: 'footer', label: 'Footer' },
    { id: 'categories', label: 'Categorias' }
]

function createEmptyCarouselForm() {
    return {
        src: '',
        alt: ''
    }
}

function createEmptyCategoryForm() {
    return {
        name: '',
        description: '',
        image: ''
    }
}

function createCategoryForm(category) {
    if (!category) {
        return createEmptyCategoryForm()
    }

    return {
        name: category.name || '',
        description: category.description || '',
        image: category.image || ''
    }
}

function createEmptyProductForm() {
    return {
        title: '',
        category: '',
        description: '',
        seller: '',
        sellerLogo: '',
        originalPrice: '',
        discountPercent: '',
        installments: '12',
        shipping: 'Frete gratis',
        image: '',
        gallery: []
    }
}

function createProductForm(product) {
    if (!product) {
        return createEmptyProductForm()
    }

    return {
        title: product.title || '',
        category: product.category || '',
        description: product.description || '',
        seller: product.seller || '',
        sellerLogo: product.sellerLogo || '',
        originalPrice: product.originalPrice || '',
        discountPercent: product.discountPercent || '',
        installments: product.installments || '12',
        shipping: product.shipping || 'Frete gratis',
        image: product.image || '',
        gallery: Array.isArray(product.gallery) && product.gallery.length
            ? product.gallery.slice()
            : (product.image ? [product.image] : [])
    }
}

function createEmptyCommentForm() {
    return {
        name: '',
        stars: '5',
        comment: ''
    }
}

function createCommentForm(comment) {
    if (!comment) {
        return createEmptyCommentForm()
    }

    return {
        name: comment.name || '',
        stars: String(comment.stars || '5'),
        comment: comment.comment || ''
    }
}

function getSelectionOfferIds(storeConfig) {
    if (Array.isArray(storeConfig.selectionOfferIds) && storeConfig.selectionOfferIds.length) {
        return storeConfig.selectionOfferIds.slice()
    }

    return (storeConfig.offers || []).map(offer => offer.id)
}

function getSortedProducts(products) {
    return (products || []).slice().sort(sortOffersByDiscount)
}

function createPreviewFallback(fallbackId) {
    return {
        id: fallbackId,
        title: 'Produto sem nome',
        description: '',
        seller: 'Loja oficial',
        sellerLogo: '',
        originalPrice: '0',
        discountPercent: '0',
        installments: '1',
        shipping: 'Frete gratis',
        image: '',
        gallery: [],
        query: 'Produto'
    }
}

function mergeUniqueImages(firstList, secondList) {
    const nextImages = []

    ;(firstList || []).concat(secondList || []).forEach(image => {
        if (image && nextImages.indexOf(image) === -1) {
            nextImages.push(image)
        }
    })

    return nextImages
}

function buildProductFromForm(form, fallbackId) {
    const safeId = fallbackId || 'product-preview'
    const fallback = createPreviewFallback(safeId)
    const gallery = mergeUniqueImages(form.gallery, form.image ? [form.image] : [])
    const mainImage = form.image || gallery[0] || ''

    return normalizeOffer({
        id: safeId,
        title: form.title,
        category: form.category,
        description: form.description,
        seller: form.seller,
        sellerLogo: form.sellerLogo,
        originalPrice: form.originalPrice,
        discountPercent: form.discountPercent,
        installments: form.installments,
        shipping: form.shipping,
        image: mainImage,
        gallery,
        query: form.title
    }, fallback, safeId)
}

function areIdListsEqual(firstList, secondList) {
    const left = firstList || []
    const right = secondList || []

    if (left.length !== right.length) {
        return false
    }

    for (let index = 0; index < left.length; index += 1) {
        if (left[index] !== right[index]) {
            return false
        }
    }

    return true
}

export default class Admin extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            activeTab: 'store',
            carouselForm: createEmptyCarouselForm(),
            editingCarouselId: null,
            categoryForm: createEmptyCategoryForm(),
            editingCategoryId: null,
            productForm: createEmptyProductForm(),
            editingProductId: null,
            commentForm: createEmptyCommentForm(),
            editingCommentId: null,
            selectedFeaturedOfferId: props.storeConfig.featuredOfferId || '',
            selectedOfferIds: getSelectionOfferIds(props.storeConfig),
            uploadError: ''
        }

        this.handleTabChange = this.handleTabChange.bind(this)
        this.handleStoreNameChange = this.handleStoreNameChange.bind(this)
        this.handleLogoUpload = this.handleLogoUpload.bind(this)
        this.handleLogoReset = this.handleLogoReset.bind(this)
        this.handlePaymentFieldChange = this.handlePaymentFieldChange.bind(this)
        this.handleCarouselFieldChange = this.handleCarouselFieldChange.bind(this)
        this.handleCarouselSubmit = this.handleCarouselSubmit.bind(this)
        this.handleCarouselEditCancel = this.handleCarouselEditCancel.bind(this)
        this.handleCarouselUpload = this.handleCarouselUpload.bind(this)
        this.handleCategoryFieldChange = this.handleCategoryFieldChange.bind(this)
        this.handleCategorySubmit = this.handleCategorySubmit.bind(this)
        this.handleCategoryEditCancel = this.handleCategoryEditCancel.bind(this)
        this.handleCategoryUpload = this.handleCategoryUpload.bind(this)
        this.handleProductFieldChange = this.handleProductFieldChange.bind(this)
        this.handleProductSubmit = this.handleProductSubmit.bind(this)
        this.handleProductEditCancel = this.handleProductEditCancel.bind(this)
        this.handleProductUpload = this.handleProductUpload.bind(this)
        this.handleProductImageRemove = this.handleProductImageRemove.bind(this)
        this.handleProductSellerLogoUpload = this.handleProductSellerLogoUpload.bind(this)
        this.handleCommentFieldChange = this.handleCommentFieldChange.bind(this)
        this.handleCommentSubmit = this.handleCommentSubmit.bind(this)
        this.handleCommentEditCancel = this.handleCommentEditCancel.bind(this)
        this.handleFeaturedOfferConfirm = this.handleFeaturedOfferConfirm.bind(this)
        this.handleSelectionOffersConfirm = this.handleSelectionOffersConfirm.bind(this)
    }

    componentDidUpdate(prevProps) {
        const nextFeaturedOfferId = this.props.storeConfig.featuredOfferId || ''
        const previousFeaturedOfferId = prevProps.storeConfig.featuredOfferId || ''
        const nextSelectedOfferIds = getSelectionOfferIds(this.props.storeConfig)
        const previousSelectedOfferIds = getSelectionOfferIds(prevProps.storeConfig)

        if (
            previousFeaturedOfferId !== nextFeaturedOfferId ||
            !areIdListsEqual(previousSelectedOfferIds, nextSelectedOfferIds)
        ) {
            this.setState({
                selectedFeaturedOfferId: nextFeaturedOfferId,
                selectedOfferIds: nextSelectedOfferIds
            })
        }
    }

    handleAsyncImageUpload(file, options, onSuccess) {
        if (!file) {
            return Promise.resolve()
        }

        return uploadStoreImage(file, options)
            .then(imageSrc => {
                this.setState({ uploadError: '' })
                onSuccess(imageSrc)
            })
            .catch(() => {
                this.setState({
                    uploadError: 'Nao foi possivel enviar a imagem para a API agora.'
                })
            })
    }

    handleTabChange(activeTab) {
        this.setState({
            activeTab,
            selectedFeaturedOfferId: this.props.storeConfig.featuredOfferId || '',
            selectedOfferIds: getSelectionOfferIds(this.props.storeConfig),
            uploadError: ''
        })
    }

    handleStoreNameChange(ev) {
        const storeName = ev.target.value

        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, { storeName }))
    }

    handleFooterFieldChange(field, ev) {
        const value = ev.target.value

        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            footer: Object.assign({}, prevConfig.footer, {
                [field]: value
            })
        }))
    }

    handlePaymentFieldChange(field, ev) {
        const value = field === 'enabled' ? ev.target.checked : ev.target.value

        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            payment: Object.assign({}, prevConfig.payment, {
                [field]: value
            })
        }))
    }

    handleLogoUpload(ev) {
        const file = ev.target.files[0]

        this.handleAsyncImageUpload(file, {
            folder: 'logo',
            maxWidth: 960,
            maxHeight: 320,
            quality: 0.84
        }, image => {
            this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
                logoDataUrl: image
            }))
        })

        ev.target.value = ''
    }

    handleLogoReset() {
        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            logoDataUrl: ''
        }))
    }

    handleCarouselFieldChange(field, ev) {
        const value = ev.target.value

        this.setState(prevState => ({
            carouselForm: Object.assign({}, prevState.carouselForm, {
                [field]: value
            })
        }))
    }

    handleCarouselUpload(ev) {
        const file = ev.target.files[0]

        this.handleAsyncImageUpload(file, {
            folder: 'carousel',
            maxWidth: 1920,
            maxHeight: 700,
            quality: 0.84
        }, image => {
            this.setState(prevState => ({
                carouselForm: Object.assign({}, prevState.carouselForm, {
                    src: image
                })
            }))
        })

        ev.target.value = ''
    }

    handleCarouselSubmit(ev) {
        ev.preventDefault()

        const src = this.state.carouselForm.src.trim()
        const alt = this.state.carouselForm.alt.trim()

        if (!src) {
            return
        }

        const editingCarouselId = this.state.editingCarouselId

        this.props.onStoreConfigChange(prevConfig => {
            const nextSlides = editingCarouselId
                ? prevConfig.carouselSlides.map(slide => slide.id === editingCarouselId
                    ? Object.assign({}, slide, {
                        src,
                        alt: alt || slide.alt
                    })
                    : slide
                )
                : prevConfig.carouselSlides.concat({
                    id: 'slide-' + Date.now(),
                    src,
                    alt: alt || 'Novo banner'
                })

            return Object.assign({}, prevConfig, {
                carouselSlides: nextSlides
            })
        })

        this.setState({
            carouselForm: createEmptyCarouselForm(),
            editingCarouselId: null
        })
    }

    handleCarouselEdit(slide) {
        this.setState({
            activeTab: 'carousel',
            editingCarouselId: slide.id,
            carouselForm: {
                src: slide.src,
                alt: slide.alt || ''
            }
        })
    }

    handleCarouselEditCancel() {
        this.setState({
            editingCarouselId: null,
            carouselForm: createEmptyCarouselForm()
        })
    }

    handleCarouselRemove(slideId) {
        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            carouselSlides: prevConfig.carouselSlides.filter(slide => slide.id !== slideId)
        }))

        if (this.state.editingCarouselId === slideId) {
            this.handleCarouselEditCancel()
        }
    }

    handleCategoryFieldChange(field, ev) {
        const value = ev.target.value

        this.setState(prevState => ({
            categoryForm: Object.assign({}, prevState.categoryForm, {
                [field]: value
            })
        }))
    }

    handleCategoryUpload(ev) {
        const file = ev.target.files[0]

        this.handleAsyncImageUpload(file, {
            folder: 'categories',
            maxWidth: 720,
            maxHeight: 720,
            quality: 0.82
        }, image => {
            this.setState(prevState => ({
                categoryForm: Object.assign({}, prevState.categoryForm, {
                    image
                })
            }))
        })

        ev.target.value = ''
    }

    handleCategorySubmit(ev) {
        ev.preventDefault()

        const name = this.state.categoryForm.name.trim()
        const description = this.state.categoryForm.description.trim()
        const image = this.state.categoryForm.image

        if (!name) {
            return
        }

        const editingCategoryId = this.state.editingCategoryId

        this.props.onStoreConfigChange(prevConfig => {
            const nextCategories = editingCategoryId
                ? prevConfig.categories.map(category => category.id === editingCategoryId
                    ? Object.assign({}, category, { name, description, image })
                    : category
                )
                : prevConfig.categories.concat({
                    id: 'category-' + Date.now(),
                    name,
                    description,
                    image
                })

            return Object.assign({}, prevConfig, {
                categories: nextCategories
            })
        })

        this.setState({
            categoryForm: createEmptyCategoryForm(),
            editingCategoryId: null
        })
    }

    handleCategoryEdit(category) {
        this.setState({
            activeTab: 'categories',
            editingCategoryId: category.id,
            categoryForm: createCategoryForm(category)
        })
    }

    handleCategoryEditCancel() {
        this.setState({
            editingCategoryId: null,
            categoryForm: createEmptyCategoryForm()
        })
    }

    handleCategoryRemove(categoryId) {
        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            categories: prevConfig.categories.filter(category => category.id !== categoryId)
        }))

        if (this.state.editingCategoryId === categoryId) {
            this.handleCategoryEditCancel()
        }
    }

    handleProductFieldChange(field, ev) {
        const value = ev.target.value

        this.setState(prevState => ({
            productForm: Object.assign({}, prevState.productForm, {
                [field]: value
            })
        }))
    }

    handleProductUpload(ev) {
        const files = Array.prototype.slice.call(ev.target.files || [])

        if (!files.length) {
            return
        }

        const uploadOptions = {
            folder: 'products',
            maxWidth: 1200,
            maxHeight: 1200,
            quality: 0.84
        }

        Promise.all(files.map(file => uploadStoreImage(file, uploadOptions)))
            .then(images => {
                const validImages = images.filter(Boolean)

                this.setState(prevState => {
                    const gallery = mergeUniqueImages(prevState.productForm.gallery, validImages)

                    return {
                        uploadError: '',
                        productForm: Object.assign({}, prevState.productForm, {
                            gallery,
                            image: prevState.productForm.image || gallery[0] || ''
                        })
                    }
                })
            })
            .catch(() => {
                this.setState({
                    uploadError: 'Nao foi possivel enviar as imagens para a API agora.'
                })
            })

        ev.target.value = ''
    }

    handleProductImageRemove(imageToRemove) {
        this.setState(prevState => {
            const gallery = (prevState.productForm.gallery || []).filter(image => image !== imageToRemove)

            return {
                productForm: Object.assign({}, prevState.productForm, {
                    gallery,
                    image: prevState.productForm.image === imageToRemove
                        ? (gallery[0] || '')
                        : prevState.productForm.image
                })
            }
        })
    }

    handleProductSellerLogoUpload(ev) {
        const file = ev.target.files[0]

        this.handleAsyncImageUpload(file, {
            folder: 'sellers',
            maxWidth: 480,
            maxHeight: 480,
            quality: 0.82
        }, image => {
            this.setState(prevState => ({
                productForm: Object.assign({}, prevState.productForm, {
                    sellerLogo: image
                })
            }))
        })

        ev.target.value = ''
    }

    handleProductSubmit(ev) {
        ev.preventDefault()

        const editingProductId = this.state.editingProductId
        const title = this.state.productForm.title.trim()
        const category = this.state.productForm.category.trim()

        if (!title || !category) {
            return
        }

        const nextProductId = editingProductId || 'product-' + Date.now()
        const nextProduct = buildProductFromForm(Object.assign({}, this.state.productForm, {
            title,
            category
        }), nextProductId)

        this.props.onStoreConfigChange(prevConfig => {
            const nextProducts = editingProductId
                ? (prevConfig.products || []).map(product => product.id === editingProductId ? nextProduct : product)
                : (prevConfig.products || []).concat(nextProduct)

            const nextFeaturedOfferId = prevConfig.featuredOfferId || ''
            const nextSelectionOfferIds = Array.isArray(prevConfig.selectionOfferIds)
                ? prevConfig.selectionOfferIds.slice()
                : []

            return Object.assign({}, prevConfig, {
                products: nextProducts,
                featuredOfferId: nextFeaturedOfferId,
                selectionOfferIds: nextSelectionOfferIds
            })
        })

        this.setState({
            productForm: createEmptyProductForm(),
            editingProductId: null
        })
    }

    handleProductEdit(product) {
        this.setState({
            activeTab: 'products',
            editingProductId: product.id,
            productForm: createProductForm(product)
        })
    }

    handleProductEditCancel() {
        this.setState({
            editingProductId: null,
            productForm: createEmptyProductForm()
        })
    }

    handleProductRemove(productId) {
        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            products: (prevConfig.products || []).filter(product => product.id !== productId),
            featuredOfferId: prevConfig.featuredOfferId === productId ? '' : prevConfig.featuredOfferId,
            selectionOfferIds: (prevConfig.selectionOfferIds || []).filter(offerId => offerId !== productId)
        }))

        if (this.state.editingProductId === productId) {
            this.handleProductEditCancel()
        }
    }

    handleCommentFieldChange(field, ev) {
        const value = ev.target.value

        this.setState(prevState => ({
            commentForm: Object.assign({}, prevState.commentForm, {
                [field]: value
            })
        }))
    }

    handleCommentSubmit(ev) {
        ev.preventDefault()

        const editingCommentId = this.state.editingCommentId
        const name = this.state.commentForm.name.trim()
        const comment = this.state.commentForm.comment.trim()

        if (!name || !comment) {
            return
        }

        const nextComment = {
            id: editingCommentId || 'comment-' + Date.now(),
            name,
            stars: this.state.commentForm.stars,
            comment
        }

        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            comments: editingCommentId
                ? (prevConfig.comments || []).map(item => item.id === editingCommentId ? nextComment : item)
                : (prevConfig.comments || []).concat(nextComment)
        }))

        this.setState({
            commentForm: createEmptyCommentForm(),
            editingCommentId: null
        })
    }

    handleCommentEdit(comment) {
        this.setState({
            activeTab: 'comments',
            editingCommentId: comment.id,
            commentForm: createCommentForm(comment)
        })
    }

    handleCommentEditCancel() {
        this.setState({
            editingCommentId: null,
            commentForm: createEmptyCommentForm()
        })
    }

    handleCommentRemove(commentId) {
        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            comments: (prevConfig.comments || []).filter(comment => comment.id !== commentId)
        }))

        if (this.state.editingCommentId === commentId) {
            this.handleCommentEditCancel()
        }
    }

    handleFeaturedSelectionToggle(productId) {
        this.setState(prevState => ({
            selectedFeaturedOfferId: prevState.selectedFeaturedOfferId === productId ? '' : productId
        }))
    }

    handleFeaturedOfferConfirm(ev) {
        ev.preventDefault()

        if (!this.state.selectedFeaturedOfferId) {
            return
        }

        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            featuredOfferId: this.state.selectedFeaturedOfferId,
            selectionOfferIds: (prevConfig.selectionOfferIds || []).filter(offerId => offerId !== this.state.selectedFeaturedOfferId)
        }))
    }

    handleSelectionOfferToggle(productId) {
        this.setState(prevState => ({
            selectedOfferIds: prevState.selectedOfferIds.indexOf(productId) >= 0
                ? prevState.selectedOfferIds.filter(offerId => offerId !== productId)
                : prevState.selectedOfferIds.concat(productId)
        }))
    }

    handleSelectionOffersConfirm(ev) {
        ev.preventDefault()

        const nextSelectedOfferIds = this.state.selectedOfferIds.filter(offerId => offerId !== this.state.selectedFeaturedOfferId)

        this.props.onStoreConfigChange(prevConfig => Object.assign({}, prevConfig, {
            selectionOfferIds: nextSelectedOfferIds
        }))
    }

    renderOfferSnapshot(product) {
        if (!product) {
            return <p className="admin-empty">Nenhum produto selecionado.</p>
        }

        return (
            <article className="admin-offer-preview-card featured">
                <div className="admin-seller-inline">
                    {
                        product.sellerLogo ? (
                            <div className="admin-seller-logo-preview">
                                <img src={product.sellerLogo} alt={product.seller || 'Vendedor'} />
                            </div>
                        ) : null
                    }
                    <div>
                        <span className="admin-offer-meta">Vendido por</span>
                        <strong className="admin-seller-name">{product.seller || 'Loja oficial'}</strong>
                    </div>
                </div>
                <div className="admin-offer-preview-image">
                    <img src={product.image} alt={product.title} />
                </div>
                <strong>{product.title}</strong>
                <span className="admin-preview-old-price">{formatCurrency(product.originalPrice)}</span>
                <div className="admin-preview-price-row">
                    <span className="admin-preview-price">{formatCurrency(product.currentPrice)}</span>
                    <span className="admin-preview-discount">{formatDiscountLabel(product.discountPercent)}</span>
                </div>
                <span className="admin-preview-installment">{formatInstallmentLabel(product.currentPrice, product.installments)}</span>
                <span className="admin-preview-shipping">{product.shipping}</span>
                <span className="admin-preview-savings">{formatSavingsLabel(product.originalPrice, product.currentPrice)}</span>
            </article>
        )
    }

    renderSelectionList(products, selectedIds, singleSelection) {
        return (
            <div className="admin-selector-list">
                {
                    products.map(product => {
                        const checked = selectedIds.indexOf(product.id) >= 0

                        return (
                            <label className="admin-selector-item" key={product.id}>
                                <div className="admin-selector-check">
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => singleSelection
                                            ? this.handleFeaturedSelectionToggle(product.id)
                                            : this.handleSelectionOfferToggle(product.id)
                                        }
                                    />
                                </div>
                                <div className="admin-selector-preview">
                                    <img src={product.image} alt={product.title} />
                                </div>
                                <div className="admin-selector-copy">
                                    <strong>{product.title}</strong>
                                    <p>{formatCurrency(product.originalPrice)} por {formatCurrency(product.currentPrice)}</p>
                                    <p>{formatDiscountLabel(product.discountPercent)} - {formatInstallmentLabel(product.currentPrice, product.installments)}</p>
                                </div>
                            </label>
                        )
                    })
                }
            </div>
        )
    }

    renderStoreTab() {
        const { storeName, logoDataUrl } = this.props.storeConfig

        return (
            <div className="admin-grid">
                <section className="admin-card">
                    <span className="admin-card-label">Loja</span>
                    <h3>Identidade da plataforma</h3>
                    <div className="admin-field">
                        <label htmlFor="store-name">Nome da plataforma</label>
                        <input
                            id="store-name"
                            value={storeName}
                            onChange={this.handleStoreNameChange}
                            placeholder="Nome exibido no topo da loja"
                        />
                    </div>
                    <div className="admin-field">
                        <label>Logo da loja</label>
                        <div className="admin-actions">
                            <label className="upload-trigger">
                                Enviar arquivo
                                <input type="file" accept="image/*" onChange={this.handleLogoUpload} />
                            </label>
                            <button type="button" className="secondary-btn" onClick={this.handleLogoReset}>
                                Restaurar logo padrao
                            </button>
                        </div>
                    </div>
                </section>
                <section className="admin-card">
                    <span className="admin-card-label">Preview</span>
                    <div className="admin-brand-preview">
                        <div
                            className="res-img logo-img admin-brand-logo"
                            style={logoDataUrl ? { backgroundImage: 'url(' + logoDataUrl + ')' } : {}}
                        />
                        <strong>{storeName}</strong>
                        <span>Esse preview aparece no cabecalho da aplicacao.</span>
                    </div>
                </section>
            </div>
        )
    }

    renderFooterTab() {
        const footer = this.props.storeConfig.footer

        return (
            <div className="admin-grid">
                <section className="admin-card">
                    <span className="admin-card-label">Footer</span>
                    <h3>Informacoes exibidas no rodape</h3>
                    <div className="admin-field">
                        <label htmlFor="footer-title">Titulo</label>
                        <input
                            id="footer-title"
                            value={footer.title}
                            onChange={this.handleFooterFieldChange.bind(this, 'title')}
                            placeholder="Ex.: Atendimento"
                        />
                    </div>
                    <div className="admin-field">
                        <label htmlFor="footer-description">Descricao</label>
                        <textarea
                            id="footer-description"
                            value={footer.description}
                            onChange={this.handleFooterFieldChange.bind(this, 'description')}
                            placeholder="Texto principal do footer"
                        />
                    </div>
                    <div className="admin-field">
                        <label htmlFor="footer-email">E-mail</label>
                        <input
                            id="footer-email"
                            value={footer.email}
                            onChange={this.handleFooterFieldChange.bind(this, 'email')}
                            placeholder="suporte@sualoja.com"
                        />
                    </div>
                    <div className="admin-field">
                        <label htmlFor="footer-phone">Telefone</label>
                        <input
                            id="footer-phone"
                            value={footer.phone}
                            onChange={this.handleFooterFieldChange.bind(this, 'phone')}
                            placeholder="(00) 0000-0000"
                        />
                    </div>
                    <div className="admin-field" style={{ marginBottom: 0 }}>
                        <label htmlFor="footer-copy">Copyright</label>
                        <input
                            id="footer-copy"
                            value={footer.copyright}
                            onChange={this.handleFooterFieldChange.bind(this, 'copyright')}
                            placeholder="Linha final do rodape"
                        />
                    </div>
                </section>
                <section className="admin-card">
                    <span className="admin-card-label">Preview</span>
                    <h3>{footer.title}</h3>
                    <p style={{ color: '#5c5c5c', lineHeight: 1.7 }}>{footer.description}</p>
                    <p style={{ marginBottom: '6px' }}><strong>E-mail:</strong> {footer.email}</p>
                    <p style={{ marginTop: 0 }}><strong>Telefone:</strong> {footer.phone}</p>
                    <p style={{ marginBottom: 0, color: '#7d7d7d' }}>{footer.copyright}</p>
                </section>
            </div>
        )
    }

    renderPaymentTab() {
        const payment = this.props.storeConfig.payment || {}
        const isConfigured = payment.enabled && payment.publicKey && payment.secretKey

        return (
            <div className="admin-grid">
                <section className="admin-card">
                    <span className="admin-card-label">Pagamento</span>
                    <h3>Configuracao do gateway PortaPay</h3>

                    <div className="admin-field">
                        <label className="admin-checkbox-field">
                            <input
                                type="checkbox"
                                checked={!!payment.enabled}
                                onChange={this.handlePaymentFieldChange.bind(this, 'enabled')}
                            />
                            <span>Ativar PortaPay no checkout</span>
                        </label>
                    </div>

                    <div className="admin-field">
                        <label htmlFor="payment-api-host">API host</label>
                        <input
                            id="payment-api-host"
                            value={payment.apiHost || ''}
                            onChange={this.handlePaymentFieldChange.bind(this, 'apiHost')}
                            placeholder="api.shieldtecnologia.com"
                        />
                    </div>

                    <div className="admin-field admin-field-row">
                        <div>
                            <label htmlFor="payment-public-key">Chave publica</label>
                            <input
                                id="payment-public-key"
                                value={payment.publicKey || ''}
                                onChange={this.handlePaymentFieldChange.bind(this, 'publicKey')}
                                placeholder="pk_..."
                            />
                        </div>
                        <div>
                            <label htmlFor="payment-secret-key">Chave secreta</label>
                            <input
                                id="payment-secret-key"
                                type="password"
                                value={payment.secretKey || ''}
                                onChange={this.handlePaymentFieldChange.bind(this, 'secretKey')}
                                placeholder="sk_..."
                            />
                        </div>
                    </div>

                    <div className="admin-field admin-field-row">
                        <div>
                            <label htmlFor="payment-postback-url">Postback URL</label>
                            <input
                                id="payment-postback-url"
                                value={payment.postbackUrl || ''}
                                onChange={this.handlePaymentFieldChange.bind(this, 'postbackUrl')}
                                placeholder="https://sualoja.com/api/payments/portapay/postback"
                            />
                        </div>
                        <div>
                            <label htmlFor="payment-return-url">Return URL</label>
                            <input
                                id="payment-return-url"
                                value={payment.returnUrl || ''}
                                onChange={this.handlePaymentFieldChange.bind(this, 'returnUrl')}
                                placeholder="https://sualoja.com/checkout"
                            />
                        </div>
                    </div>

                    <div className="admin-field">
                        <label htmlFor="payment-pix-expires">Expiracao Pix em dias</label>
                        <input
                            id="payment-pix-expires"
                            value={payment.pixExpiresInDays || '1'}
                            onChange={this.handlePaymentFieldChange.bind(this, 'pixExpiresInDays')}
                            placeholder="1"
                        />
                    </div>

                    <span className="admin-upload-hint">
                        A chave secreta fica salva no backend do projeto e e usada para criar transacoes reais na PortaPay.
                    </span>
                </section>

                <section className="admin-card">
                    <span className="admin-card-label">Status</span>
                    <div className={'admin-payment-status' + (isConfigured ? ' is-ready' : ' is-pending')}>
                        <strong>{isConfigured ? 'Gateway pronto' : 'Configuracao incompleta'}</strong>
                        <p>
                            {isConfigured
                                ? 'O checkout Pix ja pode gerar cobrancas reais na PortaPay.'
                                : 'Preencha API host, chave publica e chave secreta para habilitar a cobranca Pix real.'}
                        </p>
                    </div>

                    <div className="admin-payment-summary">
                        <p><strong>Provider:</strong> PortaPay</p>
                        <p><strong>Checkout real:</strong> Pix</p>
                        <p><strong>3DS / cartao:</strong> Preparado para etapa futura</p>
                        <p><strong>Host atual:</strong> {payment.apiHost || 'api.shieldtecnologia.com'}</p>
                        <p><strong>Postback:</strong> {payment.postbackUrl || 'automatico pela API local'}</p>
                    </div>
                </section>
            </div>
        )
    }

    renderCarouselTab() {
        const carouselSlides = this.props.storeConfig.carouselSlides || []
        const isEditing = !!this.state.editingCarouselId

        return (
            <div className="admin-grid">
                <section className="admin-card">
                    <span className="admin-card-label">Slides cadastrados</span>
                    <h3>{carouselSlides.length} banners no hero</h3>
                    {
                        carouselSlides.length ? (
                            <div className="admin-list">
                                {
                                    carouselSlides.map(slide => (
                                        <article className="admin-list-item admin-slide-item" key={slide.id}>
                                            <div className="admin-slide-preview">
                                                <img className="admin-slide-image" src={slide.src} alt={slide.alt} />
                                            </div>
                                            <div className="admin-slide-copy">
                                                <strong>{slide.alt || 'Banner sem titulo'}</strong>
                                                <p className="admin-slide-url">{slide.src}</p>
                                            </div>
                                            <div className="admin-list-actions">
                                                <button
                                                    type="button"
                                                    className="secondary-btn"
                                                    onClick={this.handleCarouselEdit.bind(this, slide)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    type="button"
                                                    className="danger-btn"
                                                    onClick={this.handleCarouselRemove.bind(this, slide.id)}
                                                >
                                                    Excluir
                                                </button>
                                            </div>
                                        </article>
                                    ))
                                }
                            </div>
                        ) : (
                            <p className="admin-empty">Nenhum banner cadastrado ainda.</p>
                        )
                    }
                </section>
                <section className="admin-card">
                    <span className="admin-card-label">{isEditing ? 'Editar banner' : 'Novo banner'}</span>
                    <h3>{isEditing ? 'Atualize um slide do carrossel' : 'Cadastre um slide do carrossel'}</h3>
                    <form onSubmit={this.handleCarouselSubmit}>
                        <div className="admin-field">
                            <label htmlFor="carousel-src">URL ou imagem do slide</label>
                            <input
                                id="carousel-src"
                                value={this.state.carouselForm.src}
                                onChange={this.handleCarouselFieldChange.bind(this, 'src')}
                                placeholder="https://site.com/banner.jpg"
                            />
                        </div>
                        <div className="admin-field">
                            <label>Upload de imagem</label>
                            <div className="admin-actions">
                                <label className="upload-trigger">
                                    Enviar arquivo
                                    <input type="file" accept="image/*" onChange={this.handleCarouselUpload} />
                                </label>
                            </div>
                        </div>
                        <div className="admin-field">
                            <label htmlFor="carousel-alt">Texto alternativo</label>
                            <input
                                id="carousel-alt"
                                value={this.state.carouselForm.alt}
                                onChange={this.handleCarouselFieldChange.bind(this, 'alt')}
                                placeholder="Ex.: Campanha de inverno"
                            />
                        </div>
                        {
                            this.state.carouselForm.src ? (
                                <div className="admin-carousel-form-preview">
                                    <img src={this.state.carouselForm.src} alt={this.state.carouselForm.alt || 'Preview do slide'} />
                                </div>
                            ) : null
                        }
                        <div className="admin-actions">
                            <button type="submit" className="primary-btn">
                                {isEditing ? 'Salvar banner' : 'Adicionar banner'}
                            </button>
                            {
                                isEditing ? (
                                    <button type="button" className="secondary-btn" onClick={this.handleCarouselEditCancel}>
                                        Cancelar edicao
                                    </button>
                                ) : null
                            }
                        </div>
                    </form>
                </section>
            </div>
        )
    }

    renderCategoriesTab() {
        const categories = this.props.storeConfig.categories || []
        const isEditing = !!this.state.editingCategoryId

        return (
            <div className="admin-grid">
                <section className="admin-card">
                    <span className="admin-card-label">Categorias cadastradas</span>
                    <h3>{categories.length} categorias disponiveis</h3>
                    {
                        categories.length ? (
                            <div className="admin-list">
                                {
                                    categories.map(category => (
                                        <article className="admin-list-item admin-category-item" key={category.id}>
                                            {
                                                category.image ? (
                                                    <div className="admin-category-preview">
                                                        <img src={category.image} alt={category.name} />
                                                    </div>
                                                ) : null
                                            }
                                            <div className="admin-category-copy">
                                                <strong>{category.name}</strong>
                                                <p>{category.description || 'Sem descricao cadastrada.'}</p>
                                            </div>
                                            <div className="admin-list-actions">
                                                <button
                                                    type="button"
                                                    className="secondary-btn"
                                                    onClick={this.handleCategoryEdit.bind(this, category)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    type="button"
                                                    className="danger-btn"
                                                    onClick={this.handleCategoryRemove.bind(this, category.id)}
                                                >
                                                    Excluir
                                                </button>
                                            </div>
                                        </article>
                                    ))
                                }
                            </div>
                        ) : (
                            <p className="admin-empty">Nenhuma categoria cadastrada ainda.</p>
                        )
                    }
                </section>
                <section className="admin-card">
                    <span className="admin-card-label">{isEditing ? 'Editar categoria' : 'Nova categoria'}</span>
                    <h3>{isEditing ? 'Atualize a categoria' : 'Cadastre uma nova categoria'}</h3>
                    <form onSubmit={this.handleCategorySubmit}>
                        <div className="admin-field">
                            <label htmlFor="category-name">Nome</label>
                            <input
                                id="category-name"
                                value={this.state.categoryForm.name}
                                onChange={this.handleCategoryFieldChange.bind(this, 'name')}
                                placeholder="Ex.: Games"
                            />
                        </div>
                        <div className="admin-field">
                            <label htmlFor="category-description">Descricao</label>
                            <textarea
                                id="category-description"
                                value={this.state.categoryForm.description}
                                onChange={this.handleCategoryFieldChange.bind(this, 'description')}
                                placeholder="Detalhe rapidamente o que a categoria cobre"
                            />
                        </div>
                        <div className="admin-field">
                            <label>Imagem da categoria</label>
                            <div className="admin-actions">
                                <label className="upload-trigger">
                                    Enviar arquivo
                                    <input type="file" accept="image/*" onChange={this.handleCategoryUpload} />
                                </label>
                            </div>
                        </div>
                        {
                            this.state.categoryForm.image ? (
                                <div className="admin-form-image-preview">
                                    <img src={this.state.categoryForm.image} alt={this.state.categoryForm.name || 'Preview da categoria'} />
                                </div>
                            ) : null
                        }
                        <div className="admin-actions">
                            <button type="submit" className="primary-btn">
                                {isEditing ? 'Salvar categoria' : 'Adicionar categoria'}
                            </button>
                            {
                                isEditing ? (
                                    <button type="button" className="secondary-btn" onClick={this.handleCategoryEditCancel}>
                                        Cancelar edicao
                                    </button>
                                ) : null
                            }
                        </div>
                    </form>
                </section>
            </div>
        )
    }

    renderProductsTab() {
        const products = this.props.storeConfig.products || []
        const categories = this.props.storeConfig.categories || []
        const isEditing = !!this.state.editingProductId
        const previewProduct = buildProductFromForm(
            this.state.productForm,
            this.state.editingProductId || 'product-preview'
        )

        return (
            <div className="admin-grid">
                <section className="admin-card">
                    <span className="admin-card-label">Produtos cadastrados</span>
                    <h3>{products.length} produtos no catalogo</h3>
                    {
                        products.length ? (
                            <div className="admin-list">
                                {
                                    products.map(product => (
                                        <article className="admin-list-item admin-offer-item" key={product.id}>
                                            <div className="admin-offer-preview">
                                                <img src={product.image} alt={product.title} />
                                            </div>
                                            <div className="admin-offer-copy">
                                                <strong>{product.title}</strong>
                                                <p>{product.category || 'Sem categoria'}</p>
                                                <div className="admin-seller-inline compact">
                                                    {
                                                        product.sellerLogo ? (
                                                            <div className="admin-seller-logo-preview small">
                                                                <img src={product.sellerLogo} alt={product.seller || 'Vendedor'} />
                                                            </div>
                                                        ) : null
                                                    }
                                                    <span className="admin-offer-meta">Vendedor: {product.seller || 'Loja oficial'}</span>
                                                </div>
                                                <p>{formatCurrency(product.originalPrice)} por {formatCurrency(product.currentPrice)} - {formatDiscountLabel(product.discountPercent)}</p>
                                                <p>{formatInstallmentLabel(product.currentPrice, product.installments)} - {formatSavingsLabel(product.originalPrice, product.currentPrice)}</p>
                                            </div>
                                            <div className="admin-list-actions">
                                                <button
                                                    type="button"
                                                    className="secondary-btn"
                                                    onClick={this.handleProductEdit.bind(this, product)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    type="button"
                                                    className="danger-btn"
                                                    onClick={this.handleProductRemove.bind(this, product.id)}
                                                >
                                                    Excluir
                                                </button>
                                            </div>
                                        </article>
                                    ))
                                }
                            </div>
                        ) : (
                            <p className="admin-empty">Nenhum produto cadastrado ainda.</p>
                        )
                    }
                </section>
                <section className="admin-card">
                    <span className="admin-card-label">{isEditing ? 'Editar produto' : 'Novo produto'}</span>
                    <h3>{isEditing ? 'Atualize um produto' : 'Cadastre um produto para as vitrines'}</h3>
                    <form onSubmit={this.handleProductSubmit}>
                        <div className="admin-field">
                            <label htmlFor="product-title">Nome do produto</label>
                            <input
                                id="product-title"
                                value={this.state.productForm.title}
                                onChange={this.handleProductFieldChange.bind(this, 'title')}
                                placeholder="Ex.: Kit 4 Pneus 195/55R15 Continental PowerContact 2"
                            />
                        </div>
                        <div className="admin-field">
                            <label htmlFor="product-category">Categoria</label>
                            <select
                                id="product-category"
                                value={this.state.productForm.category}
                                onChange={this.handleProductFieldChange.bind(this, 'category')}
                                disabled={!categories.length}
                            >
                                <option value="">Selecione uma categoria</option>
                                {
                                    categories.map(category => (
                                        <option key={category.id} value={category.name}>{category.name}</option>
                                    ))
                                }
                            </select>
                        </div>
                        <div className="admin-field">
                            <label htmlFor="product-description">Descricao do produto</label>
                            <textarea
                                id="product-description"
                                value={this.state.productForm.description}
                                onChange={this.handleProductFieldChange.bind(this, 'description')}
                                placeholder="Descreva o produto como na pagina do Mercado Livre. Voce pode usar varias linhas."
                            />
                        </div>
                        <div className="admin-field admin-field-row">
                            <div>
                                <label htmlFor="product-seller">Vendedor</label>
                                <input
                                    id="product-seller"
                                    value={this.state.productForm.seller}
                                    onChange={this.handleProductFieldChange.bind(this, 'seller')}
                                    placeholder="Ex.: Sonnic Parts"
                                />
                            </div>
                            <div>
                                <label>Logo do vendedor</label>
                                <div className="admin-actions">
                                    <label className="upload-trigger">
                                        Enviar logo
                                        <input type="file" accept="image/*" onChange={this.handleProductSellerLogoUpload} />
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div className="admin-field admin-field-row">
                            <div>
                                <label htmlFor="product-original-price">Valor original</label>
                                <input
                                    id="product-original-price"
                                    value={this.state.productForm.originalPrice}
                                    onChange={this.handleProductFieldChange.bind(this, 'originalPrice')}
                                    placeholder="2234.00"
                                />
                            </div>
                            <div>
                                <label htmlFor="product-discount">Percentual off</label>
                                <input
                                    id="product-discount"
                                    value={this.state.productForm.discountPercent}
                                    onChange={this.handleProductFieldChange.bind(this, 'discountPercent')}
                                    placeholder="24"
                                />
                            </div>
                        </div>
                        <div className="admin-field admin-field-row">
                            <div>
                                <label htmlFor="product-current-price">Valor atual</label>
                                <input
                                    id="product-current-price"
                                    value={formatCurrency(previewProduct.currentPrice)}
                                    disabled
                                />
                            </div>
                            <div>
                                <label htmlFor="product-installments">Parcelas permitidas</label>
                                <input
                                    id="product-installments"
                                    value={this.state.productForm.installments}
                                    onChange={this.handleProductFieldChange.bind(this, 'installments')}
                                    placeholder="12"
                                />
                            </div>
                        </div>
                        <div className="admin-field admin-field-row">
                            <div>
                                <label htmlFor="product-shipping">Texto de frete</label>
                                <input
                                    id="product-shipping"
                                    value={this.state.productForm.shipping}
                                    onChange={this.handleProductFieldChange.bind(this, 'shipping')}
                                    placeholder="Frete gratis"
                                />
                            </div>
                            <div>
                                <label>Valor OFF</label>
                                <input value={formatSavingsLabel(previewProduct.originalPrice, previewProduct.currentPrice)} disabled />
                            </div>
                        </div>
                        <div className="admin-field">
                            <label>Imagens do produto</label>
                            <div className="admin-actions">
                                <label className="upload-trigger">
                                    Enviar imagens
                                    <input type="file" accept="image/*" multiple onChange={this.handleProductUpload} />
                                </label>
                            </div>
                            <span className="admin-upload-hint">A primeira imagem da galeria vira a capa do produto.</span>
                        </div>
                        {
                            this.state.productForm.gallery && this.state.productForm.gallery.length ? (
                                <div className="admin-form-gallery">
                                    {
                                        this.state.productForm.gallery.map((image, index) => (
                                            <div className="admin-form-gallery-item" key={image}>
                                                <img src={image} alt={(this.state.productForm.title || 'Preview do produto') + ' ' + (index + 1)} />
                                                {image === this.state.productForm.image ? <span className="admin-form-gallery-badge">Capa</span> : null}
                                                <button
                                                    type="button"
                                                    className="admin-gallery-remove"
                                                    onClick={this.handleProductImageRemove.bind(this, image)}
                                                >
                                                    Remover
                                                </button>
                                            </div>
                                        ))
                                    }
                                </div>
                            ) : null
                        }
                        {
                            this.state.productForm.sellerLogo ? (
                                <div className="admin-inline-seller-preview">
                                    <div className="admin-seller-logo-preview">
                                        <img src={this.state.productForm.sellerLogo} alt={this.state.productForm.seller || 'Logo do vendedor'} />
                                    </div>
                                    <div>
                                        <span className="admin-offer-meta">Logo do vendedor</span>
                                        <strong className="admin-seller-name">{this.state.productForm.seller || 'Loja oficial'}</strong>
                                    </div>
                                </div>
                            ) : null
                        }
                        <div className="admin-actions">
                            <button type="submit" className="primary-btn">
                                {isEditing ? 'Salvar produto' : 'Adicionar produto'}
                            </button>
                            {
                                isEditing ? (
                                    <button type="button" className="secondary-btn" onClick={this.handleProductEditCancel}>
                                        Cancelar edicao
                                    </button>
                                ) : null
                            }
                        </div>
                    </form>
                    <div className="admin-product-metrics">
                        <span>{formatDiscountLabel(previewProduct.discountPercent)}</span>
                        <span>{formatInstallmentLabel(previewProduct.currentPrice, previewProduct.installments)}</span>
                    </div>
                </section>
            </div>
        )
    }

    renderCommentsTab() {
        const comments = this.props.storeConfig.comments || []
        const isEditing = !!this.state.editingCommentId

        return (
            <div className="admin-grid">
                <section className="admin-card">
                    <span className="admin-card-label">Comentarios cadastrados</span>
                    <h3>{comments.length} comentarios publicados</h3>
                    {
                        comments.length ? (
                            <div className="admin-list">
                                {
                                    comments.map(comment => (
                                        <article className="admin-list-item admin-comment-item" key={comment.id}>
                                            <div className="admin-comment-copy">
                                                <strong>{comment.name}</strong>
                                                <span className="admin-comment-rating">{comment.stars} estrelas</span>
                                                <p>{comment.comment}</p>
                                            </div>
                                            <div className="admin-list-actions">
                                                <button
                                                    type="button"
                                                    className="secondary-btn"
                                                    onClick={this.handleCommentEdit.bind(this, comment)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    type="button"
                                                    className="danger-btn"
                                                    onClick={this.handleCommentRemove.bind(this, comment.id)}
                                                >
                                                    Excluir
                                                </button>
                                            </div>
                                        </article>
                                    ))
                                }
                            </div>
                        ) : (
                            <p className="admin-empty">Nenhum comentario cadastrado ainda.</p>
                        )
                    }
                </section>
                <section className="admin-card">
                    <span className="admin-card-label">{isEditing ? 'Editar comentario' : 'Novo comentario'}</span>
                    <h3>{isEditing ? 'Atualize um comentario' : 'Cadastre um comentario para as avaliacoes'}</h3>
                    <form onSubmit={this.handleCommentSubmit}>
                        <div className="admin-field">
                            <label htmlFor="comment-name">Nome</label>
                            <input
                                id="comment-name"
                                value={this.state.commentForm.name}
                                onChange={this.handleCommentFieldChange.bind(this, 'name')}
                                placeholder="Ex.: Joao da Silva"
                            />
                        </div>
                        <div className="admin-field">
                            <label htmlFor="comment-stars">Quantidade de estrelas</label>
                            <select
                                id="comment-stars"
                                value={this.state.commentForm.stars}
                                onChange={this.handleCommentFieldChange.bind(this, 'stars')}
                            >
                                <option value="5">5 estrelas</option>
                                <option value="4">4 estrelas</option>
                                <option value="3">3 estrelas</option>
                                <option value="2">2 estrelas</option>
                                <option value="1">1 estrela</option>
                            </select>
                        </div>
                        <div className="admin-field">
                            <label htmlFor="comment-text">Comentario</label>
                            <textarea
                                id="comment-text"
                                value={this.state.commentForm.comment}
                                onChange={this.handleCommentFieldChange.bind(this, 'comment')}
                                placeholder="Escreva a opiniao do cliente sobre o produto"
                            />
                        </div>
                        <div className="admin-actions">
                            <button type="submit" className="primary-btn">
                                {isEditing ? 'Salvar comentario' : 'Adicionar comentario'}
                            </button>
                            {
                                isEditing ? (
                                    <button type="button" className="secondary-btn" onClick={this.handleCommentEditCancel}>
                                        Cancelar edicao
                                    </button>
                                ) : null
                            }
                        </div>
                    </form>
                </section>
            </div>
        )
    }

    renderFeaturedOfferTab() {
        const products = getSortedProducts(this.props.storeConfig.products || [])
        const selectedProduct = products.find(product => product.id === this.state.selectedFeaturedOfferId) || null

        return (
            <div className="admin-grid">
                <section className="admin-card">
                    <span className="admin-card-label">Oferta do dia</span>
                    <h3>Selecione o produto com destaque principal</h3>
                    {
                        products.length ? (
                            <form onSubmit={this.handleFeaturedOfferConfirm}>
                                {this.renderSelectionList(products, [this.state.selectedFeaturedOfferId], true)}
                                <div className="admin-actions">
                                    <button type="submit" className="primary-btn" disabled={!this.state.selectedFeaturedOfferId}>
                                        Confirmar oferta do dia
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <p className="admin-empty">Cadastre produtos antes de escolher a oferta do dia.</p>
                        )
                    }
                </section>
                <section className="admin-card">
                    <span className="admin-card-label">Preview</span>
                    {this.renderOfferSnapshot(selectedProduct)}
                </section>
            </div>
        )
    }

    renderOffersTab() {
        const products = getSortedProducts(this.props.storeConfig.products || [])
        const featuredOfferId = this.props.storeConfig.featuredOfferId || this.state.selectedFeaturedOfferId
        const availableProducts = products.filter(product => product.id !== featuredOfferId)
        const selectedProducts = this.state.selectedOfferIds
            .map(offerId => products.find(product => product.id === offerId))
            .filter(Boolean)

        return (
            <div className="admin-grid">
                <section className="admin-card">
                    <span className="admin-card-label">Selecao do dia</span>
                    <h3>Escolha os produtos do carrossel lateral</h3>
                    {
                        availableProducts.length ? (
                            <form onSubmit={this.handleSelectionOffersConfirm}>
                                {this.renderSelectionList(availableProducts, this.state.selectedOfferIds, false)}
                                <div className="admin-actions">
                                    <button type="submit" className="primary-btn">
                                        Confirmar selecao do dia
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <p className="admin-empty">Cadastre mais produtos ou troque a oferta do dia para montar a selecao do dia.</p>
                        )
                    }
                </section>
                <section className="admin-card">
                    <span className="admin-card-label">Preview</span>
                    <h3>{selectedProducts.length} produtos selecionados</h3>
                    {
                        selectedProducts.length ? (
                            <div className="admin-selected-products">
                                {
                                    selectedProducts.map(product => (
                                        <article key={product.id} className="admin-selected-product">
                                            <div className="admin-selected-product-image">
                                                <img src={product.image} alt={product.title} />
                                            </div>
                                            <div>
                                                <strong>{product.title}</strong>
                                                <p>{formatCurrency(product.currentPrice)} - {formatDiscountLabel(product.discountPercent)}</p>
                                            </div>
                                        </article>
                                    ))
                                }
                            </div>
                        ) : (
                            <p className="admin-empty">Selecione pelo menos um produto para o carrossel.</p>
                        )
                    }
                </section>
            </div>
        )
    }

    renderContent() {
        switch (this.state.activeTab) {
            case 'carousel':
                return this.renderCarouselTab()
            case 'products':
                return this.renderProductsTab()
            case 'payment':
                return this.renderPaymentTab()
            case 'comments':
                return this.renderCommentsTab()
            case 'featured-offer':
                return this.renderFeaturedOfferTab()
            case 'offers':
                return this.renderOffersTab()
            case 'footer':
                return this.renderFooterTab()
            case 'categories':
                return this.renderCategoriesTab()
            case 'store':
            default:
                return this.renderStoreTab()
        }
    }

    render() {
        const { storeConfig } = this.props

        return (
            <section className="page admin-page">
                <header className="admin-hero">
                    <div>
                        <span className="admin-eyebrow">Painel admin</span>
                        <h1>Gerencie sua loja em um unico lugar</h1>
                        <p>
                            Atualize o carrossel, categorias com imagem, o catalogo de produtos e as vitrines de oferta sem duplicar cadastro.
                        </p>
                    </div>
                    <aside className="admin-status">
                        <strong>{storeConfig.storeName}</strong>
                        <span>
                            {storeConfig.carouselSlides.length} banners, {storeConfig.categories.length} categorias, {storeConfig.products.length} produtos, {storeConfig.comments.length} comentarios e {storeConfig.offers.length} itens na selecao do dia.
                        </span>
                    </aside>
                </header>
                <nav className="admin-tabs">
                    {
                        tabs.map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                className={'admin-tab' + (this.state.activeTab === tab.id ? ' active' : '')}
                                onClick={this.handleTabChange.bind(this, tab.id)}
                            >
                                {tab.label}
                            </button>
                        ))
                    }
                </nav>
                {
                    this.state.uploadError ? (
                        <div className="admin-inline-error">{this.state.uploadError}</div>
                    ) : null
                }
                {this.renderContent()}
            </section>
        )
    }
}
