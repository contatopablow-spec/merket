import React from 'react'
import ReactDOM from 'react-dom'

import OffersSection from './OffersSection'

describe('OffersSection', () => {
    let container

    beforeEach(() => {
        container = document.createElement('div')
        document.body.appendChild(container)
    })

    afterEach(() => {
        ReactDOM.unmountComponentAtNode(container)
        document.body.removeChild(container)
        container = null
    })

    it('renders one featured card and eight carousel cards by default', () => {
        ReactDOM.render(<OffersSection />, container)

        expect(container.querySelectorAll('[data-testid="offers-featured-card"]').length).toBe(1)
        expect(container.querySelectorAll('[data-testid="offers-product-card"]').length).toBe(8)
    })
})
