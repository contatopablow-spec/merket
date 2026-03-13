import React from 'react'
import PropTypes from 'prop-types'

export default function ReviewPhotosCarousel(props) {
    return (
        <div className="market-review-photos-block">
            <h3>Opinioes com fotos</h3>
            <div className="market-review-photos-track">
                {
                    props.photos.map((photo, index) => (
                        <article key={photo.src + '-' + index} className="market-review-photo-card">
                            <img alt={'Foto de avaliacao ' + (index + 1)} src={photo.src} />
                            <span>{photo.rating} estrelas</span>
                        </article>
                    ))
                }
            </div>
        </div>
    )
}

ReviewPhotosCarousel.propTypes = {
    photos: PropTypes.arrayOf(PropTypes.shape({
        rating: PropTypes.number.isRequired,
        src: PropTypes.string.isRequired
    }))
}

ReviewPhotosCarousel.defaultProps = {
    photos: []
}
