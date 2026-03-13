import React from 'react'

export default function CheckoutLayout(props) {
    return (
        <section className="checkout-page">
            <div className="checkout-shell">
                {props.header}
                <div className={'checkout-grid' + (props.sidebar ? '' : ' checkout-grid--single')}>
                    <div className="checkout-main">
                        {props.children}
                    </div>
                    {props.sidebar ? (
                        <aside className="checkout-sidebar">
                            {props.sidebar}
                        </aside>
                    ) : null}
                </div>
            </div>
        </section>
    )
}
