import React from 'react'

import PixQRCode from '../PixQRCode'

export default function PixPaymentStep(props) {
    return (
        <section className="checkout-card checkout-card--pix">
            <PixQRCode
                copied={props.copied}
                pixCode={props.pixCode}
                total={props.total}
                transactionId={props.transactionId}
                transactionStatus={props.transactionStatus}
                onCopy={props.onCopy}
                onFinish={props.onFinish}
            />
        </section>
    )
}
