import React from 'react'
import { Route } from 'react-router-dom'

import Flex from '../components/Flex'
import Header from '../components/Header'
import defaultLogo from '../assets/Mercado-Livre-logo.png'
import paymentIcon from '../assets/svg/Meios de pagamento/svg abc/payment.svg'
import shippingIcon from '../assets/svg/Meios de pagamento/svg abc/shipping.svg'
import protectedIcon from '../assets/svg/Meios de pagamento/svg abc/protected.svg'

import './Layout.css'

const FOOTER_BENEFITS = [
    {
        icon: paymentIcon,
        title: 'Escolha como pagar',
        description: 'Com Mercado Pago, voce paga com cartao, boleto ou Pix. Voce tambem pode pagar em ate 12x sem cartao com a Linha de Credito.',
        linkLabel: 'Como pagar com Mercado Pago'
    },
    {
        icon: shippingIcon,
        title: 'Frete gratis a partir de R$ 19',
        description: 'Ao se cadastrar no Mercado Livre, voce tem frete gratis em milhares de produtos.'
    },
    {
        icon: protectedIcon,
        title: 'Seguranca, do inicio ao fim',
        description: 'Voce nao gostou do que comprou? Devolva! No Mercado Livre nao ha nada que voce nao possa fazer, porque voce esta sempre protegido.',
        linkLabel: 'Como te protegemos'
    }
]

const FOOTER_COLUMNS = [
    {
        title: 'Sobre o',
        links: ['Mercado Livre', 'Investor relations', 'Tendencias', 'Sustentabilidade', 'Blog']
    },
    {
        title: 'Outros sites',
        links: ['Desenvolvedores', 'Mercado Pago', 'Envios', 'Mercado Shops', 'Mercado Ads']
    },
    {
        title: 'Contato',
        links: ['Comprar', 'Vender', 'Solucao de problemas', 'Seguranca']
    },
    {
        title: 'Redes sociais',
        links: ['X', 'Facebook', 'Instagram', 'YouTube']
    },
    {
        title: 'Minha conta',
        links: ['Resumo', 'Favoritos', 'Vender']
    },
    {
        title: 'Assinaturas',
        links: ['Meli+', 'Disney+', 'HBO Max', 'Netflix', 'Apple TV+', 'Paramount+', 'Globoplay Premium']
    },
    {
        title: 'Temporadas',
        links: ['Dia do consumidor', 'Dia das maes', 'Black Friday', 'Descontaco']
    }
]

const FOOTER_LEGAL_LINKS = [
    'Trabalhe conosco',
    'Termos e condicoes',
    'Promocoes',
    'Como cuidamos da sua privacidade',
    'Acessibilidade',
    'Contato',
    'Informacoes sobre seguros',
    'Programa de Afiliados'
]

const FOOTER_LABELS = {
    expanded: 'Menos informacoes \u25B2',
    collapsed: 'Mais informacoes \u25BC'
}

export default class Layout extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            isFooterExpanded: false
        }

        this.handleFooterToggle = this.handleFooterToggle.bind(this)
    }

    handleFooterToggle() {
        this.setState(prevState => ({
            isFooterExpanded: !prevState.isFooterExpanded
        }))
    }

    render() {
        const logoSrc = this.props.storeConfig.logoDataUrl || defaultLogo

        return (
            <Route render={({ history }) => (
                <Flex.Column stretch style={{ minHeight: '100vh' }}>
                    <Header
                        history={history}
                        logoSrc={logoSrc}
                        storeName={this.props.storeConfig.storeName}
                    />
                    <main className="flex-col flex layout-main">
                        { this.props.children }
                    </main>
                    <footer className="ml-footer">
                        <div className="ml-footer-top-shell">
                            <div className="ml-footer-top">
                                {FOOTER_BENEFITS.map((benefit, index) => (
                                    <React.Fragment key={benefit.title}>
                                        <section className="benefit">
                                            <img src={benefit.icon} alt={benefit.title} />
                                            <h3>{benefit.title}</h3>
                                            <p>{benefit.description}</p>
                                            {benefit.linkLabel ? <a href="#footer-details">{benefit.linkLabel}</a> : null}
                                        </section>
                                        {index < FOOTER_BENEFITS.length - 1 ? <div className="divider" /> : null}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>

                        <div className="more-info" id="footer-details">
                            <div className="footer-more">
                                <button
                                    id="toggleFooter"
                                    type="button"
                                    onClick={this.handleFooterToggle}
                                    aria-expanded={this.state.isFooterExpanded}
                                >
                                    {this.state.isFooterExpanded ? FOOTER_LABELS.expanded : FOOTER_LABELS.collapsed}
                                </button>

                                <div className={'footer-dropdown' + (this.state.isFooterExpanded ? ' active' : '')}>
                                    <div className="ml-footer-links-shell">
                                        <div className="footer-links">
                                            {FOOTER_COLUMNS.map(column => (
                                                <div className="col" key={column.title}>
                                                    <h4>{column.title}</h4>
                                                    {column.links.map(link => (
                                                        <a
                                                            key={link}
                                                            href="#footer-details"
                                                            className="ml-footer-anchor"
                                                        >
                                                            {link}
                                                        </a>
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="ml-footer-bottom-shell">
                            <div className="footer-legal">
                                <div className="links">
                                    {FOOTER_LEGAL_LINKS.map(link => (
                                        <a key={link} href="#footer-details">{link}</a>
                                    ))}
                                </div>
                                <p className="copyright">{'Copyright \u00A9 1999-2026 Ebazar.com.br LTDA.'}</p>
                                <p className="cnpj">
                                    CNPJ n.o 03.007.331/0001-41 / Av. das Nacoes Unidas, no 3.003, Bonfim, Osasco/SP - CEP 06233-903 - empresa do grupo Mercado Livre.
                                </p>
                            </div>
                        </div>
                    </footer>
                </Flex.Column>
            )} />
        )
    }
}
