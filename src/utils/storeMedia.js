import { buildApiUrl } from './api'
import { prepareImageForStorage } from './imageStorage'

export function uploadStoreImage(file, options) {
    if (!file) {
        return Promise.resolve('')
    }

    if (typeof fetch !== 'function') {
        return Promise.reject(new Error('fetch_unavailable'))
    }

    const settings = Object.assign({
        folder: 'general'
    }, options || {})

    return prepareImageForStorage(file, settings)
        .then(dataUrl => fetch(buildApiUrl('/api/uploads'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                dataUrl,
                fileName: file.name,
                folder: settings.folder
            })
        }))
        .then(response => {
            if (!response.ok) {
                throw new Error('image_upload_failed')
            }

            return response.json()
        })
        .then(payload => payload.src || '')
}
