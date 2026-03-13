import { buildApiUrl } from './api'

export function fetchPortaPayConfig() {
    return fetch(buildApiUrl('/api/payments/portapay/config'))
        .then(response => {
            if (!response.ok) {
                throw new Error('payment_config_fetch_failed')
            }

            return response.json()
        })
}

export function createPortaPayPixTransaction(payload) {
    return fetch(buildApiUrl('/api/payments/portapay/pix'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    }).then(async response => {
        const data = await response.json().catch(() => ({}))

        if (!response.ok) {
            const error = new Error(data.message || 'portapay_pix_create_failed')
            error.details = data
            throw error
        }

        return data
    })
}

export function getPortaPayTransaction(transactionId) {
    return fetch(buildApiUrl('/api/payments/portapay/transactions/' + encodeURIComponent(transactionId)))
        .then(async response => {
            const data = await response.json().catch(() => ({}))

            if (!response.ok) {
                const error = new Error(data.message || 'portapay_transaction_lookup_failed')
                error.details = data
                throw error
            }

            return data
        })
}
