import React from 'react'

function formatCurrency(value) {
    return 'R$ ' + Number(value || 0).toFixed(2).replace('.', ',')
}

export default function OrderSummary(props) {
    const item = props.items[0]

    return (
        <section className="checkout-summary">
            <h2>Resumo da compra</h2>

            {item ? (
                <div className="checkout-summary-product">
                    <img alt={item.title} src={item.image} />
                    <div>
                        <strong>{item.title}</strong>
                        <span>{item.quantity} unidade{item.quantity === 1 ? '' : 's'}</span>
                    </div>
                </div>
            ) : null}

            <div className="checkout-summary-rows">
                <div className="checkout-summary-row">
                    <span>Produto</span>
                    <strong>{formatCurrency(props.productsTotal)}</strong>
                </div>
                <div className="checkout-summary-row">
                    <span>Frete</span>
                    <strong>{formatCurrency(props.shippingPrice)}</strong>
                </div>
                <div className="checkout-summary-row checkout-summary-row--total">
                    <span>Voce pagara</span>
                    <strong>{formatCurrency(props.total)}</strong>
                </div>
            </div>

            <div className="checkout-summary-meta">
                <span>Entrega: {props.deliveryLabel}</span>
                <span>Pagamento: {props.paymentLabel}</span>
            </div>
        </section>
    )
}
