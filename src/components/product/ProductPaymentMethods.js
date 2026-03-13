import React from 'react'

import americanLogo from '../../assets/svg/Meios de pagamento/american.svg'
import boletoLogo from '../../assets/svg/Meios de pagamento/boleto.svg'
import eloLogo from '../../assets/svg/Meios de pagamento/elo.svg'
import masterCardLogo from '../../assets/svg/Meios de pagamento/master card.svg'
import mercadoPagoLogo from '../../assets/svg/Meios de pagamento/mercado pago.svg'
import pixLogo from '../../assets/svg/Meios de pagamento/pix.svg'
import visaLogo from '../../assets/svg/Meios de pagamento/visa.svg'

export default function ProductPaymentMethods() {
    return (
        <section className="payment-methods-card" id="product-payment-methods">
            <h3>Meios de pagamento</h3>

            <div className="payment-group">
                <span className="payment-title">Linha de Credito</span>
                <img alt="Mercado Pago" src={mercadoPagoLogo} />
            </div>

            <div className="payment-group">
                <span className="payment-title">Cartoes de credito</span>
                <span className="payment-sub">Pague em ate 12x!</span>

                <div className="payment-icons">
                    <img alt="American Express" src={americanLogo} />
                    <img alt="Elo" src={eloLogo} />
                    <img alt="Visa" src={visaLogo} />
                    <img alt="Mastercard" src={masterCardLogo} />
                </div>
            </div>

            <div className="payment-group">
                <span className="payment-title">Pix</span>
                <img alt="Pix" src={pixLogo} />
            </div>

            <div className="payment-group">
                <span className="payment-title">Boleto bancario</span>
                <img alt="Boleto" src={boletoLogo} />
            </div>

            <a className="payment-link" href="#product-payment-methods">
                Confira outros meios de pagamento
            </a>
        </section>
    )
}
