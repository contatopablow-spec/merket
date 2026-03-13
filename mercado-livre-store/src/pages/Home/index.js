import React from 'react'

import CategoryCarousel from '../../components/CategoryCarousel'
import CategoryProductSection from '../../components/CategoryProductSection'
import HeroCarousel from '../../components/HeroCarousel'
import OffersSection from '../../components/OffersSection'

import './Home.css'

export default class Home extends React.Component {
    handleProductSelect(item) {
        if (!item) {
            return
        }

        if (item.id) {
            this.props.history.push('/items/' + encodeURIComponent(item.id))
            return
        }

        this.props.history.push('/items?q=' + encodeURIComponent(item.query || item.title))
    }

    render() {
        const { storeConfig } = this.props
        const categories = storeConfig.categories || []
        const carouselSlides = storeConfig.carouselSlides || []
        const featuredOffer = storeConfig.featuredOffer
        const offers = storeConfig.offers || []
        const products = storeConfig.products || []
        const hasHero = carouselSlides.length > 0
        const categorySections = categories.map(category => ({
            category,
            products: products.filter(product => product.category === category.name).slice(0, 10)
        }))
        const categoryCarouselItems = categories.length
            ? categories.map(category => ({
                id: category.id,
                title: category.name,
                description: category.description || 'Categoria pronta para receber novos produtos.',
                image: category.image || '',
                icon: 'tag',
                button: 'Explorar',
                query: category.name
            }))
            : null

        return (
            <div className="home-shell">
                <HeroCarousel slides={carouselSlides} slideInterval={5000} />
                <CategoryCarousel
                    items={categoryCarouselItems}
                    overlapHero={hasHero}
                    onCardAction={item => this.props.history.push('/items?q=' + encodeURIComponent(item.query || item.title))}
                />
                <OffersSection
                    featuredProduct={featuredOffer}
                    products={offers}
                    onProductSelect={item => this.handleProductSelect(item)}
                />

                <section className="home-page">
                    <div className="home-category-sections">
                        {
                            categories.length ? (
                                categorySections.map(section => (
                                    <CategoryProductSection
                                        key={section.category.id}
                                        category={section.category}
                                        onProductSelect={item => this.handleProductSelect(item)}
                                        products={section.products}
                                    />
                                ))
                            ) : (
                                <div className="home-empty">
                                    Nenhuma categoria foi cadastrada ainda.
                                </div>
                            )
                        }
                    </div>
                </section>
            </div>
        )
    }
}
