import React from 'react'

const DEFAULT_ADDRESS = {
    type: 'Residencial',
    street: 'Rua Pituacu 188 - Sao Marcos, Salvador',
    cep: '41253100',
    streetName: 'Rua Pituacu',
    streetNumber: '188',
    neighborhood: 'Sao Marcos',
    city: 'Salvador',
    state: 'BA',
    country: 'BR',
    complement: 'Residencial'
}

const DELIVERY_METHODS = [
    {
        id: 'home',
        title: 'Enviar no meu endereco',
        lines: [
            'Rua Pituacu 188 - Sao Marcos, Salvador',
            'CEP 41253100',
            'Residencial'
        ],
        priceLabel: 'Gratis',
        linkLabel: 'Alterar ou escolher outro endereco'
    },
    {
        id: 'agency',
        title: 'Retirar na Agencia Mercado Livre',
        lines: [
            'Agencia Mercado Livre',
            'MV DISTRIBUIDORA DE AGUA',
            'Rua Carlos Marighella 379',
            'Sao Rafael'
        ],
        scheduleLines: [
            'Segunda a sabado das 9 as 12',
            'Segunda a sexta das 13 as 18'
        ],
        linkLabel: 'Ver agencia no mapa ou selecionar outra'
    }
]

const DELIVERY_DATES = [
    {
        id: 'saturday',
        title: 'Sabado',
        subtitle: 'Chega mais rapido',
        price: 40.99
    },
    {
        id: 'monday',
        title: 'Segunda-feira',
        subtitle: 'Entrega economica',
        price: 14.99
    },
    {
        id: 'window',
        title: 'Entre 21 e 25 de marco',
        subtitle: 'Envio padrao',
        price: 0
    },
    {
        id: 'delivery-day',
        title: 'Seu dia de entregas',
        subtitle: 'Combine com outras compras',
        price: 14.99
    }
]

const PAYMENT_METHODS = [
    {
        id: 'pix',
        title: 'Pix',
        subtitle: 'Aprovacao imediata'
    },
    {
        id: 'credit-card',
        title: 'Novo cartao de credito',
        subtitle: 'Em breve',
        disabled: true
    }
]

const DEFAULT_BILLING = {
    name: 'pablo william soares gomes',
    document: 'CPF 06538759599',
    email: 'pablo@email.com',
    phone: '71999999999'
}

const PIX_CODE = '00020126490014BR.GOV.BCB.PIX0114+5500000000005204000053039865406219.995802BR5920LOJA DEMO MERCADO LIVRE6009SAO PAULO62070503***6304ABCD'

function roundMoney(value) {
    return Math.round(Number(value || 0) * 100) / 100
}

function getDeliveryDateById(id) {
    return DELIVERY_DATES.find(option => option.id === id) || DELIVERY_DATES[2]
}

function getProductsTotal(cartItems) {
    return roundMoney((cartItems || []).reduce((total, item) => {
        return total + (Number(item.price || 0) * Number(item.quantity || 1))
    }, 0))
}

function buildInitialState() {
    const deliveryDate = getDeliveryDateById('window')

    return {
        step: 1,
        address: DEFAULT_ADDRESS,
        deliveryMethodId: 'home',
        deliveryDateId: deliveryDate.id,
        paymentMethodId: 'pix',
        combinePayments: false,
        billingInfo: DEFAULT_BILLING,
        cartItems: [],
        paymentTransaction: null,
        shippingPrice: deliveryDate.price,
        total: 0
    }
}

export const CheckoutContext = React.createContext({
    step: 1,
    address: DEFAULT_ADDRESS,
    deliveryMethods: DELIVERY_METHODS,
    deliveryDates: DELIVERY_DATES,
    paymentMethods: PAYMENT_METHODS,
    billingInfo: DEFAULT_BILLING,
    cartItems: [],
    paymentTransaction: null,
    shippingPrice: 0,
    productsTotal: 0,
    total: 0,
    selectedDeliveryMethod: DELIVERY_METHODS[0],
    selectedDeliveryDate: DELIVERY_DATES[2],
    selectedPaymentMethod: PAYMENT_METHODS[0],
    pixCode: PIX_CODE,
    startCheckout: function () {},
    setStep: function () {},
    goToNextStep: function () {},
    setDeliveryMethod: function () {},
    setDeliveryDate: function () {},
    setPaymentMethod: function () {},
    setCombinePayments: function () {},
    setBillingInfo: function () {},
    setPaymentTransaction: function () {},
    resetCheckout: function () {}
})

export class CheckoutProvider extends React.Component {
    constructor(props) {
        super(props)

        this.state = buildInitialState()

        this.startCheckout = this.startCheckout.bind(this)
        this.setStep = this.setStep.bind(this)
        this.goToNextStep = this.goToNextStep.bind(this)
        this.setDeliveryMethod = this.setDeliveryMethod.bind(this)
        this.setDeliveryDate = this.setDeliveryDate.bind(this)
        this.setPaymentMethod = this.setPaymentMethod.bind(this)
        this.setCombinePayments = this.setCombinePayments.bind(this)
        this.setBillingInfo = this.setBillingInfo.bind(this)
        this.setPaymentTransaction = this.setPaymentTransaction.bind(this)
        this.resetCheckout = this.resetCheckout.bind(this)
    }

    startCheckout(product, quantity) {
        const parsedQuantity = Math.max(parseInt(quantity, 10) || 1, 1)
        const deliveryDate = getDeliveryDateById('window')
        const cartItems = [
            {
                id: product.id,
                title: product.title,
                image: product.picture || product.image || '',
                price: roundMoney(product.currentPrice),
                quantity: parsedQuantity
            }
        ]
        const productsTotal = getProductsTotal(cartItems)

        this.setState({
            step: 1,
            address: DEFAULT_ADDRESS,
            deliveryMethodId: 'home',
            deliveryDateId: deliveryDate.id,
            paymentMethodId: 'pix',
            combinePayments: false,
            billingInfo: DEFAULT_BILLING,
            cartItems: cartItems,
            paymentTransaction: null,
            shippingPrice: deliveryDate.price,
            total: roundMoney(productsTotal + deliveryDate.price)
        })
    }

    setStep(step) {
        this.setState({
            step: Math.max(1, Math.min(6, parseInt(step, 10) || 1))
        })
    }

    goToNextStep() {
        this.setState(prevState => ({
            step: Math.min(prevState.step + 1, 6)
        }))
    }

    setDeliveryMethod(id) {
        this.setState({
            deliveryMethodId: id,
            paymentTransaction: null
        })
    }

    setDeliveryDate(id) {
        const deliveryDate = getDeliveryDateById(id)

        this.setState(prevState => {
            const productsTotal = getProductsTotal(prevState.cartItems)

            return {
                deliveryDateId: deliveryDate.id,
                paymentTransaction: null,
                shippingPrice: deliveryDate.price,
                total: roundMoney(productsTotal + deliveryDate.price)
            }
        })
    }

    setPaymentMethod(id) {
        this.setState({
            paymentMethodId: id,
            paymentTransaction: null
        })
    }

    setCombinePayments(nextValue) {
        this.setState({
            combinePayments: !!nextValue
        })
    }

    setBillingInfo(nextBilling) {
        this.setState({
            billingInfo: Object.assign({}, this.state.billingInfo, nextBilling),
            paymentTransaction: null
        })
    }

    setPaymentTransaction(paymentTransaction) {
        this.setState({
            paymentTransaction: paymentTransaction || null
        })
    }

    resetCheckout() {
        this.setState(buildInitialState())
    }

    buildValue() {
        const productsTotal = getProductsTotal(this.state.cartItems)
        const selectedDeliveryMethod = DELIVERY_METHODS.find(option => option.id === this.state.deliveryMethodId) || DELIVERY_METHODS[0]
        const selectedDeliveryDate = getDeliveryDateById(this.state.deliveryDateId)
        const selectedPaymentMethod = PAYMENT_METHODS.find(option => option.id === this.state.paymentMethodId) || PAYMENT_METHODS[0]

        return {
            step: this.state.step,
            address: this.state.address,
            deliveryMethods: DELIVERY_METHODS,
            deliveryDates: DELIVERY_DATES,
            paymentMethods: PAYMENT_METHODS,
            deliveryMethodId: this.state.deliveryMethodId,
            deliveryDateId: this.state.deliveryDateId,
            paymentMethodId: this.state.paymentMethodId,
            combinePayments: this.state.combinePayments,
            billingInfo: this.state.billingInfo,
            cartItems: this.state.cartItems,
            paymentTransaction: this.state.paymentTransaction,
            shippingPrice: this.state.shippingPrice,
            productsTotal: productsTotal,
            total: roundMoney(productsTotal + this.state.shippingPrice),
            selectedDeliveryMethod: selectedDeliveryMethod,
            selectedDeliveryDate: selectedDeliveryDate,
            selectedPaymentMethod: selectedPaymentMethod,
            pixCode: PIX_CODE,
            startCheckout: this.startCheckout,
            setStep: this.setStep,
            goToNextStep: this.goToNextStep,
            setDeliveryMethod: this.setDeliveryMethod,
            setDeliveryDate: this.setDeliveryDate,
            setPaymentMethod: this.setPaymentMethod,
            setCombinePayments: this.setCombinePayments,
            setBillingInfo: this.setBillingInfo,
            setPaymentTransaction: this.setPaymentTransaction,
            resetCheckout: this.resetCheckout
        }
    }

    render() {
        return (
            <CheckoutContext.Provider value={this.buildValue()}>
                {this.props.children}
            </CheckoutContext.Provider>
        )
    }
}
