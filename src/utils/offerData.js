export function createOfferImage(label, accentColor, backgroundColor) {
    const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 320">' +
            '<defs>' +
                '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">' +
                    '<stop offset="0%" stop-color="' + backgroundColor + '" />' +
                    '<stop offset="100%" stop-color="#ffffff" />' +
                '</linearGradient>' +
            '</defs>' +
            '<rect width="420" height="320" rx="36" fill="url(#bg)" />' +
            '<circle cx="210" cy="128" r="74" fill="' + accentColor + '" fill-opacity="0.12" />' +
            '<rect x="132" y="72" width="156" height="112" rx="26" fill="' + accentColor + '" />' +
            '<rect x="152" y="198" width="116" height="18" rx="9" fill="#d9d9d9" />' +
            '<rect x="168" y="228" width="84" height="12" rx="6" fill="#ececec" />' +
            '<text x="210" y="280" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#333333">' + label + '</text>' +
        '</svg>'

    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}

export function createSellerLogo(label, accentColor, backgroundColor) {
    const text = String(label || 'LOJA').trim().slice(0, 3).toUpperCase()
    const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">' +
            '<defs>' +
                '<linearGradient id="sellerBg" x1="0%" y1="0%" x2="100%" y2="100%">' +
                    '<stop offset="0%" stop-color="' + backgroundColor + '" />' +
                    '<stop offset="100%" stop-color="#ffffff" />' +
                '</linearGradient>' +
            '</defs>' +
            '<circle cx="80" cy="80" r="76" fill="url(#sellerBg)" />' +
            '<circle cx="80" cy="80" r="58" fill="' + accentColor + '" fill-opacity="0.18" />' +
            '<text x="80" y="94" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#333333">' + text + '</text>' +
        '</svg>'

    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}

const rawDefaultProducts = [
    {
        id: 'product-headphone',
        image: createOfferImage('Fones', '#3483fa', '#edf4ff'),
        seller: 'Audio Prime',
        sellerLogo: createSellerLogo('AP', '#3483fa', '#edf4ff'),
        title: 'Headphone Bluetooth com cancelamento de ruido',
        category: 'Tecnologia',
        originalPrice: '599',
        discountPercent: '28',
        installments: '12',
        shipping: 'Frete gratis',
        query: 'Headphone Bluetooth'
    },
    {
        id: 'offer-tv',
        image: createOfferImage('Smart TV', '#00a650', '#eefbf4'),
        seller: 'Tela Max',
        sellerLogo: createSellerLogo('TM', '#00a650', '#eefbf4'),
        title: 'Smart TV 55 polegadas 4K com HDR e assistente de voz',
        category: 'Tecnologia',
        originalPrice: '3299',
        discountPercent: '15',
        installments: '12',
        shipping: 'Frete gratis',
        query: 'Smart TV 55 4K'
    },
    {
        id: 'offer-notebook',
        image: createOfferImage('Notebook', '#f23d4f', '#fff1f3'),
        seller: 'Note Center',
        sellerLogo: createSellerLogo('NC', '#f23d4f', '#fff1f3'),
        title: 'Notebook 15 polegadas com SSD 512 GB e 16 GB RAM',
        category: 'Tecnologia',
        originalPrice: '4899',
        discountPercent: '12',
        installments: '12',
        shipping: 'Frete gratis',
        query: 'Notebook SSD 512'
    },
    {
        id: 'offer-coffee',
        image: createOfferImage('Cafeteira', '#ff7733', '#fff5ed'),
        seller: 'Casa Expresso',
        sellerLogo: createSellerLogo('CE', '#ff7733', '#fff5ed'),
        title: 'Cafeteira expresso compacta com vaporizador',
        category: 'Casa',
        originalPrice: '899',
        discountPercent: '16',
        installments: '12',
        shipping: 'Frete gratis',
        query: 'Cafeteira expresso'
    },
    {
        id: 'offer-chair',
        image: createOfferImage('Cadeira', '#7b61ff', '#f4f2ff'),
        seller: 'Setup House',
        sellerLogo: createSellerLogo('SH', '#7b61ff', '#f4f2ff'),
        title: 'Cadeira gamer ergonomica com apoio lombar',
        category: 'Casa',
        originalPrice: '1299',
        discountPercent: '23',
        installments: '12',
        shipping: 'Frete gratis',
        query: 'Cadeira gamer'
    },
    {
        id: 'offer-watch',
        image: createOfferImage('Smartwatch', '#00a0b0', '#eefbfc'),
        seller: 'Pulse Store',
        sellerLogo: createSellerLogo('PS', '#00a0b0', '#eefbfc'),
        title: 'Smartwatch com GPS, NFC e monitoramento cardiaco',
        category: 'Moda',
        originalPrice: '1099',
        discountPercent: '22',
        installments: '12',
        shipping: 'Frete gratis',
        query: 'Smartwatch GPS'
    },
    {
        id: 'offer-vacuum',
        image: createOfferImage('Aspirador', '#ffb000', '#fff8e8'),
        seller: 'Casa Smart',
        sellerLogo: createSellerLogo('CS', '#ffb000', '#fff8e8'),
        title: 'Aspirador vertical sem fio com bateria de longa duracao',
        category: 'Casa',
        originalPrice: '1499',
        discountPercent: '24',
        installments: '12',
        shipping: 'Frete gratis',
        query: 'Aspirador sem fio'
    },
    {
        id: 'offer-console',
        image: createOfferImage('Console', '#4c6fff', '#eff3ff'),
        seller: 'Play Zone',
        sellerLogo: createSellerLogo('PZ', '#4c6fff', '#eff3ff'),
        title: 'Console com SSD ultrarrapido e controle sem fio',
        category: 'Tecnologia',
        originalPrice: '4599',
        discountPercent: '8',
        installments: '12',
        shipping: 'Frete gratis',
        query: 'Console SSD'
    },
    {
        id: 'offer-phone',
        image: createOfferImage('Celular', '#11b88b', '#eefcf7'),
        seller: 'Smart Planet',
        sellerLogo: createSellerLogo('SP', '#11b88b', '#eefcf7'),
        title: 'Smartphone 256 GB com camera tripla e tela AMOLED',
        category: 'Tecnologia',
        originalPrice: '2899',
        discountPercent: '17',
        installments: '12',
        shipping: 'Frete gratis',
        query: 'Smartphone 256 GB'
    }
]

function sanitizeMoney(value, fallbackValue) {
    const source = value !== undefined && value !== null && String(value).trim() !== ''
        ? String(value)
        : String(fallbackValue || '0')

    return source.replace(',', '.').replace(/[^0-9.]/g, '')
}

function sanitizeInteger(value, fallbackValue) {
    const source = value !== undefined && value !== null && String(value).trim() !== ''
        ? String(value)
        : String(fallbackValue || '0')

    return source.replace(/[^0-9]/g, '') || '0'
}

function sanitizeText(value, fallbackValue) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
        return String(value).trim()
    }

    return fallbackValue ? String(fallbackValue).trim() : ''
}

function sanitizeGallery(images, fallbackImages) {
    const nextImages = []

    ;(images || []).concat(fallbackImages || []).forEach(image => {
        if (image && nextImages.indexOf(image) === -1) {
            nextImages.push(image)
        }
    })

    return nextImages
}

function hasOwn(source, key) {
    return Object.prototype.hasOwnProperty.call(source || {}, key)
}

function clampDiscount(value) {
    const amount = parseInt(sanitizeInteger(value, 0), 10)

    if (isNaN(amount) || amount < 0) {
        return 0
    }

    return Math.min(amount, 100)
}

function stringifyMoney(value) {
    return (Math.round((value || 0) * 100) / 100).toFixed(2)
}

export function calculateCurrentPrice(originalPrice, discountPercent) {
    const originalAmount = parseMoney(originalPrice)
    const safeDiscount = clampDiscount(discountPercent)
    const discountedAmount = originalAmount * (1 - safeDiscount / 100)

    return stringifyMoney(discountedAmount < 0 ? 0 : discountedAmount)
}

export function normalizeOffer(offer, fallbackOffer, fallbackId) {
    const fallback = fallbackOffer || {}
    const title = offer && offer.title ? offer.title : (fallback.title || 'Oferta sem titulo')
    const originalPrice = sanitizeMoney(offer && offer.originalPrice, fallback.originalPrice)
    const discountPercent = sanitizeInteger(offer && offer.discountPercent, fallback.discountPercent)
    const gallery = hasOwn(offer, 'gallery')
        ? sanitizeGallery(offer && offer.gallery, [])
        : sanitizeGallery(fallback.gallery, [])
    const fallbackImage = fallback.image || gallery[0] || createOfferImage('Oferta', '#3483fa', '#edf4ff')
    const image = sanitizeText(offer && offer.image, '') || gallery[0] || fallbackImage
    const normalizedGallery = sanitizeGallery(gallery, [image])

    return {
        id: offer && offer.id ? offer.id : (fallback.id || fallbackId || 'offer-' + Date.now()),
        image,
        gallery: normalizedGallery,
        description: sanitizeText(offer && offer.description, fallback.description),
        seller: sanitizeText(offer && offer.seller, fallback.seller || 'Loja oficial'),
        sellerLogo: offer && offer.sellerLogo ? offer.sellerLogo : (fallback.sellerLogo || ''),
        title,
        category: sanitizeText(offer && offer.category, fallback.category),
        originalPrice,
        currentPrice: calculateCurrentPrice(originalPrice, discountPercent),
        discountPercent,
        installments: sanitizeInteger(offer && offer.installments, fallback.installments || '1'),
        shipping: offer && offer.shipping ? offer.shipping : (fallback.shipping || 'Frete gratis'),
        query: offer && offer.query ? offer.query : (title || fallback.query || 'Oferta')
    }
}

export function sortOffersByDiscount(firstOffer, secondOffer) {
    const firstDiscount = clampDiscount(firstOffer && firstOffer.discountPercent)
    const secondDiscount = clampDiscount(secondOffer && secondOffer.discountPercent)

    if (firstDiscount !== secondDiscount) {
        return secondDiscount - firstDiscount
    }

    return parseMoney(secondOffer && secondOffer.originalPrice) - parseMoney(firstOffer && firstOffer.originalPrice)
}

export function parseMoney(value) {
    const parsed = parseFloat(sanitizeMoney(value, 0))
    return isNaN(parsed) ? 0 : parsed
}

export function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(parseMoney(value))
}

export function formatDiscountLabel(value) {
    return clampDiscount(value) + '% OFF'
}

export function formatInstallmentLabel(price, installments) {
    const count = parseInt(installments, 10)
    const safeCount = isNaN(count) || count < 1 ? 1 : count
    const amount = parseMoney(price) / safeCount

    return safeCount + 'x de ' + formatCurrency(amount) + ' sem juros'
}

export function formatSavingsLabel(originalPrice, currentPrice) {
    const savings = Math.max(parseMoney(originalPrice) - parseMoney(currentPrice), 0)

    return 'Economia de ' + formatCurrency(savings)
}

export const defaultProducts = rawDefaultProducts.map((product, index) => normalizeOffer(
    product,
    product,
    product.id || 'product-' + index
))

const sortedDefaultProducts = defaultProducts.slice().sort(sortOffersByDiscount)

export const defaultFeaturedOffer = Object.assign({}, sortedDefaultProducts[0])
export const defaultOffers = sortedDefaultProducts
    .filter(product => product.id !== defaultFeaturedOffer.id)
    .slice(0, 8)
    .map(product => Object.assign({}, product))
