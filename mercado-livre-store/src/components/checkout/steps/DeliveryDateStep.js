import React from 'react'

import DeliveryDateOption from '../DeliveryDateOption'

export default function DeliveryDateStep(props) {
    return (
        <section className="checkout-card">
            <span className="checkout-step-badge">Passo 2</span>
            <h1 className="checkout-title">Escolha quando sua compra chegara</h1>
            <p className="checkout-subtitle">Envio para {props.addressLabel}</p>

            <div className="checkout-stack">
                {props.options.map(option => (
                    <DeliveryDateOption
                        key={option.id}
                        price={option.price}
                        selected={props.selectedId === option.id}
                        subtitle={option.subtitle}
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
