import React from 'react'

import ReviewSection from '../ReviewSection'

function formatCurrency(value) {
    return 'R$ ' + Number(value || 0).toFixed(2).replace('.', ',')
}

export default function ReviewOrderStep(props) {
    const item = props.items[0]

    return (
        <section className="checkout-card">
            <span className="checkout-step-badge">Passo 5</span>
            <h1 className="checkout-title">Revise e confirme</h1>

            <div className="checkout-stack checkout-stack--large">
                <ReviewSection actionLabel="Modificar dados de faturamento" onAction={props.onEditBilling} title="Faturamento">
                    <p><strong>Nome</strong></p>
                    <p>{props.billingInfo.name}</p>
                    <p><strong>CPF</strong></p>
                    <p>{props.billingInfo.document}</p>
                </ReviewSection>

                <ReviewSection actionLabel="Alterar forma de entrega" onAction={props.onEditDeliveryMethod} title="Detalhe da entrega">
                    <p>{props.deliveryMethod.title}</p>
                    {props.deliveryMethod.lines.map(line => <p key={line}>{line}</p>)}
                    <button className="checkout-text-button" onClick={props.onEditDeliveryMethod} type="button">
                        Alterar endereco
                    </button>
                </ReviewSection>

                <ReviewSection actionLabel="Alterar data de entrega" onAction={props.onEditDeliveryDate} title="Envio">
                    <p>Chegara no seu endereco {props.deliveryDate.title.toLowerCase()}</p>
                    {item ? (
                        <div className="checkout-review-product">
                            <img alt={item.title} src={item.image} />
                            <div>
                                <strong>{item.title}</strong>
                                <span>Quantidade: {item.quantity}</span>
                            </div>
                        </div>
                    ) : null}
                </ReviewSection>

                <ReviewSection actionLabel="Alterar forma de pagamento" onAction={props.onEditPayment} title="Pagamento">
                    <p>{props.paymentMethod.title}</p>
                    <p>{formatCurrency(props.total)}</p>
                </ReviewSection>
            </div>

            <div className="checkout-footer-actions">
                <button className="checkout-primary-button" disabled={props.isSubmitting} onClick={props.onConfirm} type="button">
                    {props.isSubmitting ? 'Gerando Pix...' : 'Confirmar a compra'}
                </button>
            </div>
        </section>
    )
}
