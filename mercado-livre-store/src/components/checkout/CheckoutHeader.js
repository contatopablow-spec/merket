import React from 'react'

export default function CheckoutHeader(props) {
    return (
        <header className="checkout-header">
            <p className="checkout-header-kicker">Checkout Mercado Livre</p>
            <div className="checkout-stepper">
                {props.steps.map(step => {
                    const isCurrent = step.id === props.currentStep
                    const isComplete = step.id < props.currentStep

                    return (
                        <div
                            className={
                                'checkout-stepper-item' +
                                (isCurrent ? ' is-current' : '') +
                                (isComplete ? ' is-complete' : '')
                            }
                            key={step.id}
                        >
                            <span className="checkout-stepper-index">{step.id}</span>
                            <span className="checkout-stepper-label">{step.label}</span>
                        </div>
                    )
                })}
            </div>
        </header>
    )
}
