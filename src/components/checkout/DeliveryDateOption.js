import React from 'react'

function formatCurrency(value) {
    if (!value) {
        return 'Gratis'
    }

    return 'R$ ' + Number(value).toFixed(2).replace('.', ',')
}

export default function DeliveryDateOption(props) {
    return (
        <button
            className={'checkout-choice-card checkout-choice-card--compact' + (props.selected ? ' is-selected' : '')}
            onClick={props.onSelect}
            type="button"
        >
            <span className="checkout-choice-radio">
                <span className="checkout-choice-radio-fill" />
            </span>

            <span className="checkout-choice-body">
                <span className="checkout-choice-title">{props.title}</span>
                <span className="checkout-choice-line">{props.subtitle}</span>
            </span>

            <strong className="checkout-choice-price">{formatCurrency(props.price)}</strong>
        </button>
    )
}
