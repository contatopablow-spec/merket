import React from 'react'

export default function DeliveryOptionCard(props) {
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
                <span className="checkout-choice-title">{props.title}</span>

                {props.lines.map(line => (
                    <span className="checkout-choice-line" key={line}>{line}</span>
                ))}

                {props.scheduleLines && props.scheduleLines.length ? (
                    <span className="checkout-choice-schedule">
                        {props.scheduleLines.map(line => (
                            <span className="checkout-choice-line" key={line}>{line}</span>
                        ))}
                    </span>
                ) : null}

                {props.priceLabel ? <strong className="checkout-choice-price">{props.priceLabel}</strong> : null}
                {props.linkLabel ? <span className="checkout-choice-link">{props.linkLabel}</span> : null}
            </span>
        </button>
    )
}
