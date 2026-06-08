import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import gsap from 'gsap'
import { usePrefersReducedMotion } from '../hooks/useGSAPAnimation'

export function ProductCard({ product, onAddToCart }) {
  const cardRef = useRef(null)
  const imageRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (prefersReducedMotion || !cardRef.current) return

    const card = cardRef.current
    const image = imageRef.current

    const handleMouseEnter = () => {
      gsap.to(image, {
        scale: 1.05,
        duration: 0.4,
        ease: 'power2.out',
      })
      gsap.to(card.querySelector('.product-overlay'), {
        opacity: 1,
        duration: 0.3,
      })
    }

    const handleMouseLeave = () => {
      gsap.to(image, {
        scale: 1,
        duration: 0.4,
        ease: 'power2.out',
      })
      gsap.to(card.querySelector('.product-overlay'), {
        opacity: 0,
        duration: 0.3,
      })
    }

    card.addEventListener('mouseenter', handleMouseEnter)
    card.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      card.removeEventListener('mouseenter', handleMouseEnter)
      card.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [prefersReducedMotion])

  const handleAddToCart = () => {
    onAddToCart(product)
    // Pulse animation on button
    if (!prefersReducedMotion && cardRef.current) {
      gsap.fromTo(
        cardRef.current.querySelector('.add-to-cart-btn'),
        { scale: 1 },
        { scale: 1.1, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.inOut' }
      )
    }
  }

  return (
    <article className="product-card" ref={cardRef}>
      <div className="product-image-wrapper">
        <img
          ref={imageRef}
          src={product.image}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        <div className="product-overlay">
          <button className="add-to-cart-btn" onClick={handleAddToCart} aria-label="Add to cart">
            Add to Cart
          </button>
        </div>
      </div>
      <div className="product-info">
        <div className="product-badges">
          <span className="product-badge">{product.categoryName}</span>
          <span className="product-badge product-badge--muted">{product.stockStatus}</span>
        </div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <p className="product-submeta">
          {product.fit} {product.sizes.length ? `• Sizes ${product.sizes.join(', ')}` : ''}
        </p>
        <div className="product-footer">
          <div className="product-pricing">
            <span className="product-price">{product.priceLabel}</span>
            {product.compareAtLabel && <span className="product-compare-at">{product.compareAtLabel}</span>}
          </div>
        </div>
      </div>
    </article>
  )
}

ProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    categoryName: PropTypes.string.isRequired,
    compareAtLabel: PropTypes.string,
    fit: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    priceLabel: PropTypes.string.isRequired,
    sizes: PropTypes.arrayOf(PropTypes.string).isRequired,
    stockStatus: PropTypes.string.isRequired,
  }).isRequired,
  onAddToCart: PropTypes.func.isRequired,
}
