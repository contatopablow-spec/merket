import React from 'react'

export default function ReviewSection(props) {
    return (
        <section className="checkout-review-section">
            <div className="checkout-review-header">
                <h3>{props.title}</h3>
                {props.actionLabel ? (
                    <button className="checkout-text-button" onClick={props.onAction} type="button">
                        {props.actionLabel}
                    </button>
                ) : null}
            </div>
            <div className="checkout-review-content">
                {props.children}
            </div>
        </section>
    )
}
