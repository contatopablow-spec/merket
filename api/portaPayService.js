const fetch = require('node-fetch')

function buildBaseUrl(apiHost) {
    const host = (apiHost || '').trim() || 'api.shieldtecnologia.com'

    if (/^https?:\/\//i.test(host)) {
        return host.replace(/\/+$/, '')
    }

    return 'https://' + host.replace(/\/+$/, '')
}

function buildAuthHeader(publicKey, secretKey) {
    return 'Basic ' + Buffer.from(String(publicKey || '') + ':' + String(secretKey || '')).toString('base64')
}

function assertPaymentConfig(paymentConfig) {
    if (!paymentConfig || !paymentConfig.enabled) {
        throw new Error('portapay_not_enabled')
    }

    if (!paymentConfig.publicKey || !paymentConfig.secretKey) {
        throw new Error('portapay_missing_keys')
    }
}

async function createTransaction(paymentConfig, payload) {
    assertPaymentConfig(paymentConfig)

    const response = await fetch(buildBaseUrl(paymentConfig.apiHost) + '/v1/transactions', {
        method: 'POST',
        headers: {
            Authorization: buildAuthHeader(paymentConfig.publicKey, paymentConfig.secretKey),
            Accept: 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
        const error = new Error(data.message || 'portapay_transaction_failed')
        error.statusCode = response.status
        error.payload = data
        throw error
    }

    return data
}

async function getTransaction(paymentConfig, transactionId) {
    assertPaymentConfig(paymentConfig)

    const response = await fetch(buildBaseUrl(paymentConfig.apiHost) + '/v1/transactions/' + encodeURIComponent(transactionId), {
        method: 'GET',
        headers: {
            Authorization: buildAuthHeader(paymentConfig.publicKey, paymentConfig.secretKey),
            Accept: 'application/json'
        }
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
        const error = new Error(data.message || 'portapay_transaction_lookup_failed')
        error.statusCode = response.status
        error.payload = data
        throw error
    }

    return data
}

module.exports = {
    createTransaction,
    getTransaction
}
