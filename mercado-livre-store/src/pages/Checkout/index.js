import React from 'react'

import CheckoutLayout from '../../components/checkout/CheckoutLayout'
import CheckoutHeader from '../../components/checkout/CheckoutHeader'
import OrderSummary from '../../components/checkout/OrderSummary'
import DeliveryMethodStep from '../../components/checkout/steps/DeliveryMethodStep'
import DeliveryDateStep from '../../components/checkout/steps/DeliveryDateStep'
import PaymentMethodStep from '../../components/checkout/steps/PaymentMethodStep'
import BillingDataStep from '../../components/checkout/steps/BillingDataStep'
import ReviewOrderStep from '../../components/checkout/steps/ReviewOrderStep'
import PixPaymentStep from '../../components/checkout/steps/PixPaymentStep'
import { CheckoutContext } from '../../context/CheckoutContext'
import { createPortaPayPixTransaction, fetchPortaPayConfig } from '../../utils/paymentApi'

import '../../components/checkout/Checkout.css'

const CHECKOUT_STEPS = [
    { id: 1, label: 'Forma de entrega' },
    { id: 2, label: 'Data de entrega' },
    { id: 3, label: 'Pagamento' },
    { id: 4, label: 'Faturamento' },
    { id: 5, label: 'Revisao' },
    { id: 6, label: 'Pix' }
]

class CheckoutView extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            copied: false,
            paymentConfig: null,
            paymentError: '',
            isSubmittingPayment: false
        }

        this.handleCopyPixCode = this.handleCopyPixCode.bind(this)
        this.handleFinish = this.handleFinish.bind(this)
        this.handleBillingFieldChange = this.handleBillingFieldChange.bind(this)
        this.handleConfirmOrder = this.handleConfirmOrder.bind(this)
        this.loadPaymentConfig = this.loadPaymentConfig.bind(this)
    }

    componentDidMount() {
        window.scrollTo(0, 0)
        this.loadPaymentConfig()
    }

    componentDidUpdate(prevProps) {
        if (prevProps.checkout.step !== this.props.checkout.step) {
            window.scrollTo(0, 0)
        }
    }

    handleCopyPixCode() {
        const pixCode = this.props.checkout.pixCode

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(pixCode).catch(() => null)
        }

        this.setState({ copied: true })
    }

    handleFinish() {
        this.props.checkout.resetCheckout()
        this.props.history.push('/')
    }

    handleBillingFieldChange(field, event) {
        this.props.checkout.setBillingInfo({
            [field]: event.target.value
        })
    }

    loadPaymentConfig() {
        fetchPortaPayConfig()
            .then(paymentConfig => {
                this.setState({
                    paymentConfig: paymentConfig,
                    paymentError: ''
                })
            })
            .catch(() => {
                this.setState({
                    paymentConfig: null,
                    paymentError: 'Nao foi possivel carregar a configuracao de pagamento.'
                })
            })
    }

    handleConfirmOrder() {
        const checkout = this.props.checkout
        const paymentConfig = this.state.paymentConfig
        const billing = checkout.billingInfo
        const item = checkout.cartItems[0]

        if (checkout.paymentMethodId !== 'pix') {
            this.setState({
                paymentError: 'No momento, a integracao real com PortaPay esta habilitada apenas para Pix.'
            })
            return
        }

        if (checkout.paymentTransaction) {
            checkout.goToNextStep()
            return
        }

        if (!paymentConfig || !paymentConfig.configured) {
            this.setState({
                paymentError: 'Configure a aba Pagamento no painel admin antes de cobrar com PortaPay.'
            })
            return
        }

        if (!billing.email || !billing.phone) {
            this.setState({
                paymentError: 'Preencha e-mail e telefone nos dados de faturamento.'
            })
            return
        }

        this.setState({
            isSubmittingPayment: true,
            paymentError: ''
        })

        createPortaPayPixTransaction({
            orderId: 'checkout-' + Date.now(),
            shippingPrice: checkout.shippingPrice,
            item: {
                id: item.id,
                title: item.title,
                quantity: item.quantity,
                unitPrice: item.price
            },
            billing: {
                name: billing.name,
                document: billing.document,
                email: billing.email,
                phone: billing.phone
            },
            address: {
                street: checkout.address.streetName,
                streetNumber: checkout.address.streetNumber,
                neighborhood: checkout.address.neighborhood,
                city: checkout.address.city,
                state: checkout.address.state,
                zipCode: checkout.address.cep,
                country: checkout.address.country,
                complement: checkout.address.complement
            }
        }).then(transaction => {
            checkout.setPaymentTransaction(transaction)
            checkout.goToNextStep()
            this.setState({
                isSubmittingPayment: false
            })
        }).catch(error => {
            this.setState({
                isSubmittingPayment: false,
                paymentError: error.message || 'Nao foi possivel criar a cobranca Pix agora.'
            })
        })
    }

    renderEmptyState() {
        return (
            <CheckoutLayout
                header={<CheckoutHeader currentStep={1} steps={CHECKOUT_STEPS} />}
                sidebar={null}
            >
                <section className="checkout-card checkout-empty">
                    <span className="checkout-step-badge">Checkout vazio</span>
                    <h1 className="checkout-title">Nenhum produto foi selecionado</h1>
                    <p>Volte para a vitrine, escolha um item e use o botao Comprar agora para iniciar este fluxo.</p>
                    <button className="checkout-primary-button" onClick={() => this.props.history.push('/')} type="button">
                        Voltar para a home
                    </button>
                </section>
            </CheckoutLayout>
        )
    }

    renderStep() {
        const checkout = this.props.checkout

        switch (checkout.step) {
        case 1:
            return (
                <DeliveryMethodStep
                    options={checkout.deliveryMethods}
                    selectedId={checkout.deliveryMethodId}
                    onContinue={checkout.goToNextStep}
                    onSelect={checkout.setDeliveryMethod}
                />
            )
        case 2:
            return (
                <DeliveryDateStep
                    addressLabel={checkout.address.street}
                    options={checkout.deliveryDates}
                    selectedId={checkout.deliveryDateId}
                    onContinue={checkout.goToNextStep}
                    onSelect={checkout.setDeliveryDate}
                />
            )
        case 3:
            return (
                <PaymentMethodStep
                    combinePayments={checkout.combinePayments}
                    options={checkout.paymentMethods}
                    selectedId={checkout.paymentMethodId}
                    onContinue={checkout.goToNextStep}
                    onSelect={checkout.setPaymentMethod}
                    onToggleCombine={event => checkout.setCombinePayments(event.target.checked)}
                />
            )
        case 4:
            return (
                <BillingDataStep
                    billingInfo={checkout.billingInfo}
                    onContinue={checkout.goToNextStep}
                    onFieldChange={this.handleBillingFieldChange}
                    onSelect={() => null}
                />
            )
        case 5:
            return (
                <ReviewOrderStep
                    billingInfo={checkout.billingInfo}
                    deliveryDate={checkout.selectedDeliveryDate}
                    deliveryMethod={checkout.selectedDeliveryMethod}
                    items={checkout.cartItems}
                    isSubmitting={this.state.isSubmittingPayment}
                    paymentMethod={checkout.selectedPaymentMethod}
                    total={checkout.total}
                    onConfirm={this.handleConfirmOrder}
                    onEditBilling={() => checkout.setStep(4)}
                    onEditDeliveryDate={() => checkout.setStep(2)}
                    onEditDeliveryMethod={() => checkout.setStep(1)}
                    onEditPayment={() => checkout.setStep(3)}
                />
            )
        case 6:
            return (
                <PixPaymentStep
                    copied={this.state.copied}
                    pixCode={
                        checkout.paymentTransaction &&
                        checkout.paymentTransaction.pix &&
                        checkout.paymentTransaction.pix.qrcode
                            ? checkout.paymentTransaction.pix.qrcode
                            : checkout.pixCode
                    }
                    total={checkout.total}
                    transactionId={checkout.paymentTransaction && checkout.paymentTransaction.id}
                    transactionStatus={checkout.paymentTransaction && checkout.paymentTransaction.status}
                    onCopy={this.handleCopyPixCode}
                    onFinish={this.handleFinish}
                />
            )
        default:
            return null
        }
    }

    render() {
        const checkout = this.props.checkout

        if (!checkout.cartItems.length) {
            return this.renderEmptyState()
        }

        return (
            <CheckoutLayout
                header={<CheckoutHeader currentStep={checkout.step} steps={CHECKOUT_STEPS} />}
                sidebar={
                    <OrderSummary
                        deliveryLabel={checkout.selectedDeliveryDate.title}
                        items={checkout.cartItems}
                        paymentLabel={checkout.selectedPaymentMethod.title}
                        productsTotal={checkout.productsTotal}
                        shippingPrice={checkout.shippingPrice}
                        total={checkout.total}
                    />
                }
            >
                {this.state.paymentError ? (
                    <div className="checkout-inline-error">{this.state.paymentError}</div>
                ) : null}
                {this.renderStep()}
            </CheckoutLayout>
        )
    }
}

export default function CheckoutPage(props) {
    return (
        <CheckoutContext.Consumer>
            {checkout => <CheckoutView {...props} checkout={checkout} />}
        </CheckoutContext.Consumer>
    )
}
