import React from 'react'
import ReactDOM from 'react-dom'

import CategoryCarousel from './CategoryCarousel'

describe('CategoryCarousel', () => {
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

    it('renders 8 cards by default', () => {
        ReactDOM.render(<CategoryCarousel />, container)

        expect(container.querySelectorAll('[data-testid="category-carousel-card"]').length).toBe(8)
    })
})
