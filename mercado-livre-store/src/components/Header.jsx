import React from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { Icon } from 'react-fa'

import CepModal from './CepModal'
import {
    fetchCepLocation,
    loadStoredCepLocation
} from '../hooks/useCepLocation'

const menuItems = [
    'Categorias',
    'Ofertas',
    'Cupons',
    'Supermercado',
    'Moda',
    'Mercado Play',
    'Vender',
    'Contato'
]

const meliPlusBanner = process.env.PUBLIC_URL + '/meli-plus-banner.webp'

function getLocationLabel(location) {
    if (!location || !location.city) {
        return 'Informe seu CEP'
    }

    return location.city + ' ' + location.cep
}

export default class Header extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            searchQuery: '',
            isCepModalOpen: false,
            location: loadStoredCepLocation(),
            isLoading: false,
            error: ''
        }

        this.handleSearchSubmit = this.handleSearchSubmit.bind(this)
        this.handleCepSubmit = this.handleCepSubmit.bind(this)
        this.handleSearchChange = this.handleSearchChange.bind(this)
        this.handleOpenCepModal = this.handleOpenCepModal.bind(this)
        this.handleCloseCepModal = this.handleCloseCepModal.bind(this)
        this.clearCepError = this.clearCepError.bind(this)
    }

    handleSearchChange(event) {
        this.setState({ searchQuery: event.target.value })
    }

    handleSearchSubmit(event) {
        event.preventDefault()

        if (!this.state.searchQuery.trim()) {
            return
        }

        this.props.history.push('/items?q=' + encodeURIComponent(this.state.searchQuery.trim()))
    }

    handleOpenCepModal() {
        this.setState({
            isCepModalOpen: true,
            error: ''
        })
    }

    handleCloseCepModal() {
        this.setState({
            isCepModalOpen: false,
            error: ''
        })
    }

    clearCepError() {
        this.setState({ error: '' })
    }

    handleCepSubmit(cep) {
        this.setState({
            isLoading: true,
            error: ''
        })

        fetchCepLocation(cep).then(location => {
            this.setState({
                location,
                isLoading: false,
                isCepModalOpen: false,
                error: ''
            })
        }).catch(error => {
            this.setState({
                isLoading: false,
                error: error.message || 'Nao foi possivel consultar o CEP agora.'
            })
        })
    }

    render() {
        return (
            <React.Fragment>
                <nav className="search-bar">
                    <div className="header-container">
                        <div className="topbar">
                            <Link to="/" className="brand-link">
                                <img className="market-logo-image" src={this.props.logoSrc} alt={this.props.storeName} />
                            </Link>
                            <form className="search-input-wrap" onSubmit={this.handleSearchSubmit}>
                                <input
                                    className="search-input"
                                    onChange={this.handleSearchChange}
                                    placeholder="Buscar produtos, marcas e muito mais..."
                                    value={this.state.searchQuery}
                                />
                                <button type="submit" className="search-btn" aria-label="Buscar">
                                    <Icon name="search" />
                                </button>
                            </form>
                            <div className="meli-plus-banner">
                                <img src={meliPlusBanner} alt="Assine meli+" />
                            </div>
                        </div>

                        <div className="nav-row">
                            <div className="nav-left">
                                <button
                                    aria-label="Selecionar CEP de entrega"
                                    className="address address-button"
                                    onClick={this.handleOpenCepModal}
                                    type="button"
                                >
                                    <span className="address-icon">
                                        <Icon name="map-marker" />
                                    </span>
                                    <span className="address-copy">
                                        <small>Enviar para</small>
                                        <strong>{getLocationLabel(this.state.location)}</strong>
                                    </span>
                                </button>

                                <div className="menu">
                                    {
                                        menuItems.map(item => (
                                            <span key={item} className="menu-item">{item}</span>
                                        ))
                                    }
                                </div>
                            </div>

                            <div className="user-menu">
                                <span className="header-link desktop-only">Crie a sua conta</span>
                                <span className="header-link">Entre</span>
                                <span className="header-link">Compras</span>
                                <button type="button" className="icon-button cart-button" aria-label="Carrinho">
                                    <Icon name="shopping-cart" />
                                </button>
                            </div>
                        </div>
                    </div>
                </nav>

                <CepModal
                    error={this.state.error}
                    isLoading={this.state.isLoading}
                    isOpen={this.state.isCepModalOpen}
                    location={this.state.location}
                    onClearError={this.clearCepError}
                    onClose={this.handleCloseCepModal}
                    onSubmit={this.handleCepSubmit}
                />
            </React.Fragment>
        )
    }
}

Header.propTypes = {
    history: PropTypes.shape({
        push: PropTypes.func.isRequired
    }).isRequired,
    logoSrc: PropTypes.string.isRequired,
    storeName: PropTypes.string.isRequired
}
