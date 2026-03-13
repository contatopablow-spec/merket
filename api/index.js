const express = require('express')
const path = require('path')
const fs = require('fs')
const cors = require('cors')

const SearchModel = require('./models/SearchModel')
const ItemModel = require('./models/ItemModel')
const { readStoreConfig, writeStoreConfig, saveUpload } = require('./storeConfigStore')
const { createTransaction, getTransaction } = require('./portaPayService')
const { savePostback } = require('./portaPayStore')

const app = express()
const PORT = fs.readFileSync(path.join(__dirname, '.env'), { encoding: 'utf8' }).trim()

app.use(cors())
app.use(express.json({ limit: '25mb' }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/', (req, res) => res.send('<h1>OK</h1>'))

app.get('/api/store-config', (req, res) => {
    res.send(readStoreConfig())
})

app.put('/api/store-config', (req, res) => {
    res.send(writeStoreConfig(req.body || {}))
})

app.post('/api/uploads', (req, res) => {
    try {
        const savedFile = saveUpload(req.body || {})
        const assetUrl = req.protocol + '://' + req.get('host') + savedFile.relativePath

        res.status(201).send({
            src: assetUrl,
            path: savedFile.relativePath,
            mimeType: savedFile.mimeType
        })
    } catch (error) {
        res.status(400).send({
            error: 'upload_failed',
            message: error.message
        })
    }
})

function getPaymentConfig() {
    const storeConfig = readStoreConfig()
    return storeConfig.payment || {}
}

app.get('/api/payments/portapay/config', (req, res) => {
    const paymentConfig = getPaymentConfig()

    res.send({
        provider: 'portapay',
        enabled: !!paymentConfig.enabled,
        configured: !!(paymentConfig.enabled && paymentConfig.publicKey && paymentConfig.secretKey),
        apiHost: paymentConfig.apiHost || 'api.shieldtecnologia.com',
        publicKey: paymentConfig.publicKey || '',
        pixExpiresInDays: paymentConfig.pixExpiresInDays || '1'
    })
})

app.post('/api/payments/portapay/pix', async (req, res) => {
    const paymentConfig = getPaymentConfig()
    const payload = req.body || {}
    const item = payload.item || {}
    const billing = payload.billing || {}
    const address = payload.address || {}
    const shippingPrice = Math.round(Number(payload.shippingPrice || 0) * 100)
    const unitPrice = Math.round(Number(item.unitPrice || 0) * 100)
    const quantity = Math.max(parseInt(item.quantity, 10) || 1, 1)
    const amount = (unitPrice * quantity) + shippingPrice

    if (!item.title || !unitPrice || !billing.name || !billing.document || !billing.email) {
        res.status(400).send({
            error: 'invalid_checkout_payload',
            message: 'Dados insuficientes para criar a cobranca Pix.'
        })
        return
    }

    try {
        const transaction = await createTransaction(paymentConfig, {
            amount: amount,
            paymentMethod: 'pix',
            pix: {
                expiresInDays: parseInt(paymentConfig.pixExpiresInDays, 10) || 1
            },
            items: [
                {
                    title: item.title,
                    unitPrice: unitPrice,
                    quantity: quantity,
                    tangible: true,
                    externalRef: item.id || ''
                }
            ],
            shipping: {
                fee: shippingPrice,
                address: {
                    street: address.street || '',
                    streetNumber: address.streetNumber || '0',
                    neighborhood: address.neighborhood || '',
                    city: address.city || '',
                    state: address.state || '',
                    zipCode: address.zipCode || '',
                    country: address.country || 'BR',
                    complement: address.complement || ''
                }
            },
            customer: {
                name: billing.name,
                email: billing.email,
                phone: billing.phone || '',
                document: {
                    number: String(billing.document || '').replace(/\D/g, ''),
                    type: String(billing.document || '').replace(/\D/g, '').length > 11 ? 'cnpj' : 'cpf'
                }
            },
            postbackUrl: paymentConfig.postbackUrl || undefined,
            returnUrl: paymentConfig.returnUrl || '',
            metadata: JSON.stringify({
                source: 'frontend-store-checkout',
                orderId: payload.orderId || '',
                productId: item.id || ''
            }),
            externalRef: payload.orderId || ('checkout-' + Date.now()),
            ip: req.ip
        })

        res.status(201).send(transaction)
    } catch (error) {
        res.status(error.statusCode || 500).send({
            error: 'portapay_pix_create_failed',
            message: error.message,
            details: error.payload || null
        })
    }
})

app.get('/api/payments/portapay/transactions/:id', async (req, res) => {
    try {
        const transaction = await getTransaction(getPaymentConfig(), req.params.id)
        res.send(transaction)
    } catch (error) {
        res.status(error.statusCode || 500).send({
            error: 'portapay_transaction_lookup_failed',
            message: error.message,
            details: error.payload || null
        })
    }
})

app.post('/api/payments/portapay/postback', (req, res) => {
    savePostback(req.body || {})
    res.status(200).send({ received: true })
})

app.get('/api/items', (req, res) => {

    SearchModel.fetch(req.query.q)
        .then(results => res.send(results))
        .catch(error => res.status(500).send('500 Internal Error: ' + error))
})

app.get('/api/items/:id', (req, res) => {

    ItemModel.get(req.params.id)
        .then(item => res.send(item))
        .catch(error => res.status(500).send('500 Internal Error'))
})

const server = app.listen(+PORT)
console.log('Mercado Libre API - listening on port ' + PORT)

module.exports = server
