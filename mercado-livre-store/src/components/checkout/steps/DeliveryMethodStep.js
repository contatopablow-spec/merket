import React from 'react'

import DeliveryOptionCard from '../DeliveryOptionCard'

export default function DeliveryMethodStep(props) {
    return (
        <section className="checkout-card">
            <span className="checkout-step-badge">Passo 1</span>
            <h1 className="checkout-title">Escolha a forma de entrega</h1>

            <div className="checkout-stack">
                {props.options.map(option => (
                    <DeliveryOptionCard
                        key={option.id}
                        linkLabel={option.linkLabel}
                        lines={option.lines}
                        priceLabel={option.priceLabel}
                        scheduleLines={option.scheduleLines}
                        selected={props.selectedId === option.id}
                        title={option.title}
                        onSelect={() => props.onSelect(option.id)}
                    />
                ))}
            </div>

            <div className="checkout-footer-actions">
                <button className="checkout-primary-button" onClick={props.onContinue} type="button">
                    Continuar
                </button>
            </div>
        </section>
    )
}
