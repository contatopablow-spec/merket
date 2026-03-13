import React from 'react'

export default function PaymentOption(props) {
    return (
        <button
            className={
                'checkout-choice-card checkout-choice-card--compact' +
                (props.selected ? ' is-selected' : '') +
                (props.disabled ? ' is-disabled' : '')
            }
            disabled={props.disabled}
            onClick={props.disabled ? null : props.onSelect}
            type="button"
        >
            <span className="checkout-choice-radio">
                <span className="checkout-choice-radio-fill" />
            </span>
            <span className="checkout-choice-body">
                <span className="checkout-choice-title">{props.title}</span>
                <span className="checkout-choice-line">{props.subtitle}</span>
            </span>
        </button>
    )
}
