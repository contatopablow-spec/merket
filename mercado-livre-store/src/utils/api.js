export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000'

export function buildApiUrl(pathname) {
    const normalizedPath = pathname && pathname.charAt(0) === '/'
        ? pathname
        : '/' + (pathname || '')

    return API_BASE_URL + normalizedPath
}
