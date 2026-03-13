import React from 'react'
import PropTypes from 'prop-types'

export default class ProductQuestions extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            question: ''
        }

        this.handleChange = this.handleChange.bind(this)
        this.handleSubmit = this.handleSubmit.bind(this)
    }

    handleChange(event) {
        this.setState({ question: event.target.value })
    }

    handleSubmit(event) {
        const nextQuestion = this.state.question.trim()

        event.preventDefault()

        if (!nextQuestion) {
            return
        }

        console.log('Pergunta enviada:', {
            productId: this.props.productId,
            question: nextQuestion
        })

        this.setState({ question: '' })
    }

    render() {
        return (
            <section className="product-info-card">
                <h2 className="product-section-title">Perguntas</h2>

                <form className="product-questions-form" onSubmit={this.handleSubmit}>
                    <input
                        className="product-questions-input"
                        onChange={this.handleChange}
                        placeholder="Digite sua pergunta..."
                        value={this.state.question}
                    />
                    <button className="product-questions-button" type="submit">
                        Perguntar
                    </button>
                </form>

                <button className="product-section-link" type="button">
                    Ver todas as perguntas
                </button>
            </section>
        )
    }
}

ProductQuestions.propTypes = {
    productId: PropTypes.string
}

ProductQuestions.defaultProps = {
    productId: ''
}
