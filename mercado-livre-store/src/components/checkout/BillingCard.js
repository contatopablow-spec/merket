import React from 'react'

export default function BillingCard(props) {
    return (
        <button
            className={'checkout-choice-card' + (props.selected ? ' is-selected' : '')}
            onClick={props.onSelect}
            type="button"
        >
            <span className="checkout-choice-radio">
                <span className="checkout-choice-radio-fill" />
            </span>
            <span className="checkout-choice-body">
                <span className="checkout-choice-title">{props.name}</span>
                <span className="checkout-choice-line">{props.document}</span>
            </span>
        </button>
    )
}
