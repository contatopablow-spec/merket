import {
    defaultFeaturedOffer,
    defaultOffers,
    defaultProducts,
    normalizeOffer,
    sortOffersByDiscount
} from './offerData'
import { buildApiUrl } from './api'

export const STORE_CONFIG_KEY = 'ml-admin-store-config'

export const defaultStoreConfig = {
    storeName: 'Mercado Livre Admin',
    logoDataUrl: '',
    payment: {
        provider: 'portapay',
        enabled: false,
        apiHost: 'api.shieldtecnologia.com',
        publicKey: '',
        secretKey: '',
        postbackUrl: '',
        returnUrl: '',
        pixExpiresInDays: '1'
    },
    carouselSlides: [
        {
            id: 'slide-1',
            src: 'https://flowbite.com/docs/images/carousel/carousel-1.svg',
            alt: 'Banner principal 1'
        },
        {
            id: 'slide-2',
            src: 'https://flowbite.com/docs/images/carousel/carousel-2.svg',
            alt: 'Banner principal 2'
        },
        {
            id: 'slide-3',
            src: 'https://flowbite.com/docs/images/carousel/carousel-3.svg',
            alt: 'Banner principal 3'
        },
        {
            id: 'slide-4',
            src: 'https://flowbite.com/docs/images/carousel/carousel-4.svg',
            alt: 'Banner principal 4'
        },
        {
            id: 'slide-5',
            src: 'https://flowbite.com/docs/images/carousel/carousel-5.svg',
            alt: 'Banner principal 5'
        }
    ],
    footer: {
        title: 'Atendimento',
        description: 'Personalize sua loja, organize categorias e deixe o rodape com a cara da plataforma.',
        email: 'suporte@lojademo.com',
        phone: '(11) 4004-0000',
        copyright: '2026 Loja Demo. Todos os direitos reservados.'
    },
    products: defaultProducts,
    featuredOfferId: defaultFeaturedOffer.id,
    selectionOfferIds: defaultOffers.map(product => product.id),
    categories: [
        {
            id: 'cat-tech',
            name: 'Tecnologia',
            description: 'Eletronicos, acessorios e dispositivos para o dia a dia.',
            image: ''
        },
        {
            id: 'cat-home',
            name: 'Casa',
            description: 'Itens para deixar sua casa mais pratica e confortavel.',
            image: ''
        },
        {
            id: 'cat-style',
            name: 'Moda',
            description: 'Looks, calcados e tendencias para todas as ocasioes.',
            image: ''
        }
    ],
    comments: [
        {
            id: 'comment-1',
            name: 'Carlos',
            stars: '5',
            comment: 'Excelente produto, entrega rapida e otimo custo-beneficio.'
        },
        {
            id: 'comment-2',
            name: 'Fernanda',
            stars: '4',
            comment: 'Boa qualidade e bem silencioso durante o uso.'
        }
    ]
}

function uniqueIds(values) {
    const ids = []

    ;(values || []).forEach(value => {
        if (value && ids.indexOf(value) === -1) {
            ids.push(value)
        }
    })

    return ids
}

function hasOwn(source, key) {
    return Object.prototype.hasOwnProperty.call(source || {}, key)
}

function getOfferById(products, offerId) {
    return (products || []).find(product => product.id === offerId) || null
}

function buildProductCatalog(config) {
    const nextConfig = config || {}
    const catalog = []
    const seenIds = {}
    const hasExplicitProducts = Array.isArray(nextConfig.products)
    const sourceProducts = hasExplicitProducts ? nextConfig.products : defaultProducts

    sourceProducts.forEach((product, index) => {
        const normalizedProduct = normalizeOffer(
            product || {},
            defaultProducts[index % defaultProducts.length],
            'product-' + index
        )

        catalog.push(normalizedProduct)
        seenIds[normalizedProduct.id] = true
    })

    if (nextConfig.featuredOffer && !seenIds[nextConfig.featuredOffer.id]) {
        const normalizedFeaturedOffer = normalizeOffer(
            nextConfig.featuredOffer,
            defaultFeaturedOffer,
            nextConfig.featuredOffer.id || 'featured-offer'
        )

        catalog.push(normalizedFeaturedOffer)
        seenIds[normalizedFeaturedOffer.id] = true
    }

    ;(nextConfig.offers || []).forEach((offer, index) => {
        if (offer && offer.id && seenIds[offer.id]) {
            return
        }

        const normalizedOffer = normalizeOffer(
            offer || {},
            defaultOffers[index % defaultOffers.length],
            'offer-' + index
        )

        catalog.push(normalizedOffer)
        seenIds[normalizedOffer.id] = true
    })

    if (catalog.length) {
        return catalog
    }

    return hasExplicitProducts ? [] : defaultProducts.slice()
}

function getFallbackFeaturedOffer(products) {
    const sortedProducts = (products || []).slice().sort(sortOffersByDiscount)

    return sortedProducts[0] || null
}

function getDefaultSelectionOfferIds(products, featuredOfferId) {
    const sortedProducts = (products || []).slice().sort(sortOffersByDiscount)

    return sortedProducts
        .filter(product => product.id !== featuredOfferId)
        .slice(0, 8)
        .map(product => product.id)
}

export function mergeStoreConfig(config) {
    const nextConfig = config || {}
    const products = buildProductCatalog(nextConfig)
    const fallbackFeaturedOffer = getFallbackFeaturedOffer(products)
    const hasExplicitProducts = Array.isArray(nextConfig.products)
    const hasExplicitFeaturedOfferId = hasOwn(nextConfig, 'featuredOfferId')
    const hasExplicitSelectionOfferIds = hasOwn(nextConfig, 'selectionOfferIds')
    const hasExplicitComments = hasOwn(nextConfig, 'comments')
    const featuredOfferId = products.length
        ? (
            hasExplicitFeaturedOfferId
                ? (getOfferById(products, nextConfig.featuredOfferId) ? nextConfig.featuredOfferId : '')
                : (
                    nextConfig.featuredOffer && getOfferById(products, nextConfig.featuredOffer.id)
                        ? nextConfig.featuredOffer.id
                        : (hasExplicitProducts ? '' : (fallbackFeaturedOffer ? fallbackFeaturedOffer.id : ''))
                )
        )
        : ''
    const selectionOfferIds = products.length ? (() => {
        const explicitIds = hasExplicitSelectionOfferIds
            ? (Array.isArray(nextConfig.selectionOfferIds) ? nextConfig.selectionOfferIds : [])
            : null
        const legacyIds = Array.isArray(nextConfig.offers) ? nextConfig.offers.map(offer => offer && offer.id) : null
        const sourceIds = explicitIds !== null ? explicitIds : (legacyIds || [])
        const requestedIds = uniqueIds(sourceIds)
            .filter(offerId => offerId !== featuredOfferId && !!getOfferById(products, offerId))

        if (explicitIds !== null) {
            return requestedIds
        }

        if (legacyIds) {
            return requestedIds
        }

        return hasExplicitProducts ? [] : getDefaultSelectionOfferIds(products, featuredOfferId)
    })() : []
    const featuredOffer = products.length ? (getOfferById(products, featuredOfferId) || fallbackFeaturedOffer) : null
    const offers = selectionOfferIds
        .map(offerId => getOfferById(products, offerId))
        .filter(Boolean)

    return {
        storeName: nextConfig.storeName || defaultStoreConfig.storeName,
        logoDataUrl: nextConfig.logoDataUrl || '',
        payment: Object.assign({}, defaultStoreConfig.payment, nextConfig.payment || {}),
        carouselSlides: Array.isArray(nextConfig.carouselSlides) && nextConfig.carouselSlides.length
            ? nextConfig.carouselSlides.map((slide, index) => ({
                id: slide.id || 'slide-' + index,
                src: slide.src || defaultStoreConfig.carouselSlides[index % defaultStoreConfig.carouselSlides.length].src,
                alt: slide.alt || 'Banner principal ' + (index + 1)
            }))
            : defaultStoreConfig.carouselSlides.slice(),
        footer: Object.assign({}, defaultStoreConfig.footer, nextConfig.footer || {}),
        products,
        featuredOfferId,
        selectionOfferIds,
        featuredOffer,
        offers,
        categories: Array.isArray(nextConfig.categories) && nextConfig.categories.length
            ? nextConfig.categories.map((category, index) => ({
                id: category.id || 'category-' + index,
                name: category.name || 'Categoria sem nome',
                description: category.description || '',
                image: category.image || ''
            }))
            : defaultStoreConfig.categories.slice(),
        comments: Array.isArray(nextConfig.comments)
            ? nextConfig.comments.map((comment, index) => ({
                id: comment.id || 'comment-' + index,
                name: comment.name || 'Cliente',
                stars: String(comment.stars || '5'),
                comment: comment.comment || ''
            }))
            : (hasExplicitComments ? [] : defaultStoreConfig.comments.slice())
    }
}

export function loadStoreConfig() {
    clearLegacyLocalConfig()

    return mergeStoreConfig(defaultStoreConfig)
}

export function saveStoreConfig(config) {
    if (typeof fetch !== 'function') {
        return Promise.resolve(mergeStoreConfig(config))
    }

    const nextConfig = mergeStoreConfig(config)

    return fetch(buildApiUrl('/api/store-config'), {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(nextConfig)
    }).then(response => {
        if (!response.ok) {
            throw new Error('store_config_save_failed')
        }

        return nextConfig
    })
}

export function fetchStoreConfig() {
    clearLegacyLocalConfig()

    if (typeof fetch !== 'function') {
        return Promise.resolve(mergeStoreConfig(defaultStoreConfig))
    }

    return fetch(buildApiUrl('/api/store-config'))
        .then(response => {
            if (!response.ok) {
                throw new Error('store_config_fetch_failed')
            }

            return response.json()
        })
        .then(config => mergeStoreConfig(config))
        .catch(() => mergeStoreConfig(defaultStoreConfig))
}

function clearLegacyLocalConfig() {
    if (typeof window === 'undefined' || !window.localStorage) {
        return
    }

    try {
        window.localStorage.removeItem(STORE_CONFIG_KEY)
    } catch (error) {
        return
    }
}
