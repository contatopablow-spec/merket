const fs = require('fs')
const path = require('path')

const DATA_DIR = path.join(__dirname, 'data')
const UPLOADS_DIR = path.join(__dirname, 'uploads')
const STORE_CONFIG_PATH = path.join(DATA_DIR, 'store-config.json')

const MIME_EXTENSION_MAP = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'image/svg+xml': '.svg'
}

function ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true })
    }
}

function ensureStorage() {
    ensureDir(DATA_DIR)
    ensureDir(UPLOADS_DIR)
}

function sanitizeSegment(value, fallback) {
    return (value || fallback || 'file')
        .toString()
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '') || fallback || 'file'
}

function buildUploadName(fileName, extension) {
    const parsedName = path.parse(fileName || 'upload')
    const baseName = sanitizeSegment(parsedName.name, 'upload')
    const safeExtension = extension || MIME_EXTENSION_MAP['image/webp']

    return [
        baseName,
        Date.now(),
        Math.random().toString(36).slice(2, 8)
    ].join('-') + safeExtension
}

function parseDataUrl(dataUrl) {
    const match = /^data:([^;,]+);base64,(.+)$/i.exec(dataUrl || '')

    if (!match) {
        throw new Error('invalid_data_url')
    }

    return {
        mimeType: match[1].toLowerCase(),
        buffer: Buffer.from(match[2], 'base64')
    }
}

function readStoreConfig() {
    ensureStorage()

    if (!fs.existsSync(STORE_CONFIG_PATH)) {
        return {}
    }

    try {
        return JSON.parse(fs.readFileSync(STORE_CONFIG_PATH, { encoding: 'utf8' })) || {}
    } catch (error) {
        return {}
    }
}

function writeStoreConfig(config) {
    ensureStorage()

    fs.writeFileSync(
        STORE_CONFIG_PATH,
        JSON.stringify(config || {}, null, 2),
        { encoding: 'utf8' }
    )

    return config || {}
}

function saveUpload(options) {
    ensureStorage()

    const uploadOptions = options || {}
    const parsedFile = parseDataUrl(uploadOptions.dataUrl)
    const folderName = sanitizeSegment(uploadOptions.folder, 'general')
    const fileExtension = MIME_EXTENSION_MAP[parsedFile.mimeType] || path.extname(uploadOptions.fileName || '') || '.bin'
    const targetDir = path.join(UPLOADS_DIR, folderName)
    const fileName = buildUploadName(uploadOptions.fileName, fileExtension)
    const targetPath = path.join(targetDir, fileName)
    const relativePath = '/uploads/' + folderName + '/' + fileName

    ensureDir(targetDir)
    fs.writeFileSync(targetPath, parsedFile.buffer)

    return {
        relativePath,
        mimeType: parsedFile.mimeType
    }
}

module.exports = {
    readStoreConfig,
    writeStoreConfig,
    saveUpload
}
