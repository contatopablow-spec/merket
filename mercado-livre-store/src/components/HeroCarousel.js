import React from 'react'
import PropTypes from 'prop-types'

import { Icon } from 'react-fa'

export default class HeroCarousel extends React.Component {

    constructor(props) {
        super(props)

        this.state = {
            activeIndex: 0
        }

        this.handleNext = this.handleNext.bind(this)
        this.handlePrevious = this.handlePrevious.bind(this)
    }

    componentDidMount() {
        this.startAutoPlay()
    }

    componentWillUnmount() {
        this.stopAutoPlay()
    }

    componentDidUpdate(prevProps) {
        if (prevProps.slides !== this.props.slides && this.state.activeIndex >= this.props.slides.length) {
            this.setState({ activeIndex: 0 })
        }
    }

    startAutoPlay() {
        this.stopAutoPlay()

        this.intervalId = setInterval(this.handleNext, this.props.slideInterval)
    }

    stopAutoPlay() {
        if (this.intervalId) {
            clearInterval(this.intervalId)
        }
    }

    handleNext() {
        this.setState(prevState => ({
            activeIndex: (prevState.activeIndex + 1) % this.props.slides.length
        }))
    }

    handlePrevious() {
        this.setState(prevState => ({
            activeIndex: (prevState.activeIndex - 1 + this.props.slides.length) % this.props.slides.length
        }))
    }

    handleSlideSelect(index) {
        this.setState({ activeIndex: index })
        this.startAutoPlay()
    }

    render() {
        if (!this.props.slides.length) {
            return null
        }

        return (
            <section className="hero-carousel">
                <div
                    className="hero-track"
                    style={{ transform: 'translateX(-' + (this.state.activeIndex * 100) + '%)' }}
                >
                    {
                        this.props.slides.map(slide => (
                            <div className="hero-slide" key={slide.src}>
                                <img src={slide.src} alt={slide.alt} />
                            </div>
                        ))
                    }
                </div>

                <button type="button" className="hero-control prev" onClick={this.handlePrevious} aria-label="Slide anterior">
                    <Icon name="angle-left" />
                </button>
                <button type="button" className="hero-control next" onClick={this.handleNext} aria-label="Proximo slide">
                    <Icon name="angle-right" />
                </button>

                <div className="hero-dots">
                    {
                        this.props.slides.map((slide, index) => (
                            <button
                                type="button"
                                key={slide.src + '-dot'}
                                className={'hero-dot' + (this.state.activeIndex === index ? ' active' : '')}
                                onClick={this.handleSlideSelect.bind(this, index)}
                                aria-label={'Ir para o slide ' + (index + 1)}
                            />
                        ))
                    }
                </div>
            </section>
        )
    }
}

HeroCarousel.propTypes = {
    slideInterval: PropTypes.number,
    slides: PropTypes.arrayOf(PropTypes.shape({
        alt: PropTypes.string,
        src: PropTypes.string.isRequired
    })).isRequired
}

HeroCarousel.defaultProps = {
    slideInterval: 5000
}
