const USER_LOCATION_KEY = 'userLocation'

export function sanitizeCep(value) {
    return String(value || '').replace(/\D/g, '').slice(0, 8)
}

export function formatCep(value) {
    const digits = sanitizeCep(value)

    if (digits.length <= 5) {
        return digits
    }

    return digits.slice(0, 5) + '-' + digits.slice(5)
}

export function normalizeCepLocation(location) {
    if (!location || !location.city || !location.state) {
        return null
    }

    return {
        cep: formatCep(location.cep || ''),
        city: String(location.city),
        state: String(location.state),
        neighborhood: location.neighborhood ? String(location.neighborhood) : '',
        street: location.street ? String(location.street) : ''
    }
}

export function loadStoredCepLocation() {
    if (typeof window === 'undefined' || !window.localStorage) {
        return null
    }

    try {
        const rawValue = window.localStorage.getItem(USER_LOCATION_KEY)

        if (!rawValue) {
            return null
        }

        return normalizeCepLocation(JSON.parse(rawValue))
    } catch (error) {
        return null
    }
}

export function saveStoredCepLocation(location) {
    if (typeof window === 'undefined' || !window.localStorage) {
        return
    }

    window.localStorage.setItem(USER_LOCATION_KEY, JSON.stringify(location))
}

export async function fetchCepLocation(rawCep) {
    const cep = sanitizeCep(rawCep)

    if (cep.length !== 8) {
        throw new Error('Informe um CEP com 8 digitos.')
    }

    const response = await fetch('https://viacep.com.br/ws/' + cep + '/json/')

    if (!response.ok) {
        throw new Error('Nao foi possivel consultar o CEP agora.')
    }

    const data = await response.json()

    if (data.erro) {
        throw new Error('CEP nao encontrado.')
    }

    const nextLocation = normalizeCepLocation({
        cep: data.cep || cep,
        city: data.localidade,
        state: data.uf,
        neighborhood: data.bairro,
        street: data.logradouro
    })

    if (!nextLocation) {
        throw new Error('Nao foi possivel identificar esse CEP.')
    }

    saveStoredCepLocation(nextLocation)

    return nextLocation
}
