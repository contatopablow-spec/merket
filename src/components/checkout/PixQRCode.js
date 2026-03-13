import React from 'react'

function formatCurrency(value) {
    return 'R$ ' + Number(value || 0).toFixed(2).replace('.', ',')
}

export default function PixQRCode(props) {
    return (
        <div className="checkout-pix-card">
            <span className="checkout-step-badge">Pagamento Pix</span>
            <h2>Falta pouco!</h2>
            <p className="checkout-pix-total">
                Pague {formatCurrency(props.total)} via Pix para concluir sua compra
            </p>

            <div className="checkout-qr-placeholder">
                <span>{props.transactionId ? 'PIX GERADO' : 'QR CODE'}</span>
            </div>

            {props.transactionId ? (
                <p className="checkout-pix-status">
                    Transacao {props.transactionId} - {props.transactionStatus}
                </p>
            ) : null}

            <div className="checkout-pix-instructions">
                <p>Escaneie um codigo QR para pagar</p>
                <ol>
                    <li>Acesse seu internet banking</li>
                    <li>Escolha pagar via Pix</li>
                    <li>Escaneie o codigo</li>
                </ol>
            </div>

            <label className="checkout-field-label" htmlFor="pix-code-input">
                Ou copie este codigo para fazer o pagamento
            </label>
            <input className="checkout-text-input" id="pix-code-input" readOnly value={props.pixCode} />

            <div className="checkout-action-row">
                <button className="checkout-primary-button" onClick={props.onCopy} type="button">
                    {props.copied ? 'Codigo copiado' : 'Copiar codigo'}
                </button>
                <button className="checkout-secondary-button" onClick={props.onFinish} type="button">
                    Ir para minhas compras
                </button>
            </div>
        </div>
    )
}
