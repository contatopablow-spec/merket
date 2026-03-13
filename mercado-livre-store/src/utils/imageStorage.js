function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()

        reader.onload = loadEvent => resolve(loadEvent.target.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
    })
}

function loadImage(dataUrl) {
    return new Promise((resolve, reject) => {
        const image = new Image()

        image.onload = () => resolve(image)
        image.onerror = reject
        image.src = dataUrl
    })
}

export function prepareImageForStorage(file, options) {
    if (!file) {
        return Promise.resolve('')
    }

    const settings = Object.assign({
        maxWidth: 1200,
        maxHeight: 1200,
        quality: 0.72,
        mimeType: 'image/webp'
    }, options || {})

    return readFileAsDataUrl(file)
        .then(originalDataUrl => (
            loadImage(originalDataUrl)
                .then(image => {
                    const originalWidth = image.naturalWidth || image.width
                    const originalHeight = image.naturalHeight || image.height

                    if (!originalWidth || !originalHeight || typeof document === 'undefined') {
                        return originalDataUrl
                    }

                    const scale = Math.min(
                        1,
                        settings.maxWidth / originalWidth,
                        settings.maxHeight / originalHeight
                    )

                    const width = Math.max(1, Math.round(originalWidth * scale))
                    const height = Math.max(1, Math.round(originalHeight * scale))
                    const canvas = document.createElement('canvas')
                    const context = canvas.getContext('2d')

                    if (!context) {
                        return originalDataUrl
                    }

                    canvas.width = width
                    canvas.height = height
                    context.drawImage(image, 0, 0, width, height)

                    let optimizedDataUrl = originalDataUrl

                    try {
                        optimizedDataUrl = canvas.toDataURL(settings.mimeType, settings.quality)
                    } catch (error) {
                        optimizedDataUrl = canvas.toDataURL('image/jpeg', settings.quality)
                    }

                    return optimizedDataUrl.length < originalDataUrl.length ? optimizedDataUrl : originalDataUrl
                })
                .catch(() => originalDataUrl)
        ))
}
