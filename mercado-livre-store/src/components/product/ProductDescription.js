import React from 'react'
import PropTypes from 'prop-types'

export default function ProductDescription(props) {
    return (
        <section className="product-info-card" id={props.sectionId || undefined}>
            <h2 className="product-section-title">Descricao do produto</h2>
            <p className="product-section-text">
                {props.description || 'Este produto nao possui uma descricao disponivel no momento.'}
            </p>
        </section>
    )
}

ProductDescription.propTypes = {
    description: PropTypes.string,
    sectionId: PropTypes.string
}

ProductDescription.defaultProps = {
    description: '',
    sectionId: ''
}
