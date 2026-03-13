import React from 'react'
import PropTypes from 'prop-types'
import { Icon } from 'react-fa'

import { formatCep } from '../hooks/useCepLocation'

export default class CepModal extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            cepValue: props.location && props.location.cep ? formatCep(props.location.cep) : ''
        }

        this.handleEscape = this.handleEscape.bind(this)
        this.handleChange = this.handleChange.bind(this)
        this.handleSubmit = this.handleSubmit.bind(this)
    }

    componentDidUpdate(prevProps) {
        if (this.props.isOpen && !prevProps.isOpen) {
            this.setState({
                cepValue: this.props.location && this.props.location.cep ? formatCep(this.props.location.cep) : ''
            })
            this.props.onClearError()
            window.addEventListener('keydown', this.handleEscape)
        }

        if (!this.props.isOpen && prevProps.isOpen) {
            window.removeEventListener('keydown', this.handleEscape)
        }

        if (
            this.props.isOpen &&
            prevProps.location !== this.props.location &&
            this.props.location &&
            this.props.location.cep &&
            (!prevProps.location || this.props.location.cep !== prevProps.location.cep)
        ) {
            this.setState({ cepValue: formatCep(this.props.location.cep) })
        }
    }

    componentWillUnmount() {
        window.removeEventListener('keydown', this.handleEscape)
    }

    handleEscape(event) {
        if (event.key === 'Escape') {
            this.props.onClose()
        }
    }

    handleChange(event) {
        this.setState({ cepValue: formatCep(event.target.value) })

        if (this.props.error) {
            this.props.onClearError()
        }
    }

    handleSubmit(event) {
        event.preventDefault()
        this.props.onSubmit(this.state.cepValue)
    }

    render() {
        if (!this.props.isOpen) {
            return null
        }

        return (
            <div className="cep-modal-backdrop" onClick={this.props.onClose}>
                <div
                    aria-labelledby="cep-modal-title"
                    aria-modal="true"
                    className="cep-modal"
                    onClick={event => event.stopPropagation()}
                    role="dialog"
                >
                    <button
                        aria-label="Fechar modal de CEP"
                        className="cep-modal-close"
                        onClick={this.props.onClose}
                        type="button"
                    >
                        <Icon name="times" />
                    </button>

                    <h3 className="cep-modal-title" id="cep-modal-title">
                        Selecione onde quer receber suas compras
                    </h3>

                    <form className="cep-modal-form" onSubmit={this.handleSubmit}>
                        <input
                            autoFocus
                            className="cep-modal-input"
                            inputMode="numeric"
                            maxLength="9"
                            onChange={this.handleChange}
                            placeholder="Digite seu CEP"
                            value={this.state.cepValue}
                        />
                        <button className="cep-modal-submit" disabled={this.props.isLoading} type="submit">
                            {this.props.isLoading ? 'Buscando...' : 'Usar'}
                        </button>
                    </form>

                    { this.props.error ? <p className="cep-modal-error">{this.props.error}</p> : null }

                    {
                        this.props.location ? (
                            <div className="cep-modal-preview">
                                <span>CEP: {this.props.location.cep}</span>
                                <span>Cidade: {this.props.location.city}</span>
                                <span>Estado: {this.props.location.state}</span>
                            </div>
                        ) : null
                    }
                </div>
            </div>
        )
    }
}

CepModal.propTypes = {
    error: PropTypes.string,
    isLoading: PropTypes.bool,
    isOpen: PropTypes.bool,
    location: PropTypes.shape({
        cep: PropTypes.string,
        city: PropTypes.string,
        state: PropTypes.string
    }),
    onClearError: PropTypes.func,
    onClose: PropTypes.func,
    onSubmit: PropTypes.func
}

CepModal.defaultProps = {
    error: '',
    isLoading: false,
    isOpen: false,
    location: null,
    onClearError: function noop() {},
    onClose: function noop() {},
    onSubmit: function noop() {}
}
