const fs = require('fs')
const path = require('path')

const DATA_DIR = path.join(__dirname, 'data')
const POSTBACKS_PATH = path.join(DATA_DIR, 'portapay-postbacks.json')

function ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true })
    }
}

function readPostbacks() {
    ensureDataDir()

    if (!fs.existsSync(POSTBACKS_PATH)) {
        return []
    }

    try {
        return JSON.parse(fs.readFileSync(POSTBACKS_PATH, { encoding: 'utf8' })) || []
    } catch (error) {
        return []
    }
}

function savePostback(payload) {
    ensureDataDir()

    const postbacks = readPostbacks()
    const nextPostbacks = [{
        receivedAt: new Date().toISOString(),
        payload: payload || {}
    }].concat(postbacks).slice(0, 100)

    fs.writeFileSync(POSTBACKS_PATH, JSON.stringify(nextPostbacks, null, 2), { encoding: 'utf8' })

    return nextPostbacks[0]
}

module.exports = {
    savePostback
}
