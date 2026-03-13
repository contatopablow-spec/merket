import React from 'react'

import BillingCard from '../BillingCard'

export default function BillingDataStep(props) {
    return (
        <section className="checkout-card">
            <span className="checkout-step-badge">Passo 4</span>
            <h1 className="checkout-title">Escolha seus dados de faturamento</h1>

            <BillingCard
                document={props.billingInfo.document}
                name={props.billingInfo.name}
                selected
                onSelect={props.onSelect}
            />

            <div className="checkout-stack">
                <div>
                    <label className="checkout-field-label" htmlFor="checkout-billing-email">E-mail</label>
                    <input
                        className="checkout-text-input"
                        id="checkout-billing-email"
                        value={props.billingInfo.email}
                        onChange={props.onFieldChange.bind(null, 'email')}
                    />
                </div>
                <div>
                    <label className="checkout-field-label" htmlFor="checkout-billing-phone">Telefone</label>
                    <input
                        className="checkout-text-input"
                        id="checkout-billing-phone"
                        value={props.billingInfo.phone}
                        onChange={props.onFieldChange.bind(null, 'phone')}
                    />
                </div>
            </div>

            <div className="checkout-action-row">
                <button className="checkout-primary-button" onClick={props.onContinue} type="button">
                    Continuar
                </button>
                <button className="checkout-secondary-button" type="button">
                    Adicionar novos dados
                </button>
            </div>
        </section>
    )
}
