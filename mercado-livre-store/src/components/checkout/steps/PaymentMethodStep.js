import React from 'react'

import PaymentOption from '../PaymentOption'

export default function PaymentMethodStep(props) {
    return (
        <section className="checkout-card">
            <span className="checkout-step-badge">Passo 3</span>
            <h1 className="checkout-title">Escolha como pagar</h1>

            <label className="checkout-toggle">
                <input checked={props.combinePayments} onChange={props.onToggleCombine} type="checkbox" />
                <span>Combinar 2 meios de pagamento</span>
            </label>

            <div className="checkout-stack">
                {props.options.map(option => (
                    <PaymentOption
                        disabled={option.disabled}
                        key={option.id}
                        selected={props.selectedId === option.id}
                        subtitle={option.subtitle}
                        title={option.title}
                        onSelect={() => props.onSelect(option.id)}
                    />
                ))}
            </div>

            <button className="checkout-text-button" type="button">
                Mostrar mais meios de pagamento
            </button>

            <div className="checkout-footer-actions">
                <button className="checkout-primary-button" onClick={props.onContinue} type="button">
                    Continuar
                </button>
            </div>
        </section>
    )
}
