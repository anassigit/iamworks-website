import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import gsap from 'gsap'
import { usePrefersReducedMotion } from '../hooks/useGSAPAnimation'
import { formatRupiah } from '../utils/catalog'

export function Cart({ cart, isOpen, onClose, onUpdateQuantity, onRemove, onCheckout, totalPrice }) {
  const cartRef = useRef(null)
  const overlayRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (!cartRef.current || !overlayRef.current) return

    if (isOpen) {
      if (prefersReducedMotion) {
        cartRef.current.style.transform = 'translateX(0)'
        overlayRef.current.style.opacity = '1'
        overlayRef.current.style.pointerEvents = 'auto'
      } else {
        gsap.to(cartRef.current, {
          x: 0,
          duration: 0.4,
          ease: 'power3.out',
        })
        gsap.to(overlayRef.current, {
          opacity: 1,
          duration: 0.3,
          onStart: () => {
            overlayRef.current.style.pointerEvents = 'auto'
          },
        })
        // Stagger cart items entrance
        gsap.from('.cart-item', {
          opacity: 0,
          x: 20,
          duration: 0.3,
          stagger: 0.05,
          ease: 'power2.out',
        })
      }
    } else {
      if (prefersReducedMotion) {
        cartRef.current.style.transform = 'translateX(100%)'
        overlayRef.current.style.opacity = '0'
        overlayRef.current.style.pointerEvents = 'none'
      } else {
        gsap.to(cartRef.current, {
          x: '100%',
          duration: 0.4,
          ease: 'power3.in',
        })
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.3,
          onComplete: () => {
            overlayRef.current.style.pointerEvents = 'none'
          },
        })
      }
    }
  }, [isOpen, prefersReducedMotion])

  return (
    <>
      <div ref={overlayRef} className="cart-overlay" onClick={onClose} aria-hidden="true"></div>
      <aside
        ref={cartRef}
        className="cart-panel"
        role="dialog"
        aria-label="Shopping cart"
        aria-modal="true"
      >
        <div className="cart-header">
          <h2>Your Cart</h2>
          <button className="cart-close" onClick={onClose} aria-label="Close cart">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="cart-content">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <p>Your cart is empty</p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <div key={item.id} className="cart-item">
                    <img src={item.image} alt={item.name} className="cart-item-image" />
                    <div className="cart-item-details">
                      <h3>{item.name}</h3>
                      <p className="cart-item-price">{item.priceLabel}</p>
                      <div className="cart-item-quantity">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      className="cart-item-remove"
                      onClick={() => onRemove(item.id)}
                      aria-label="Remove item"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-footer">
                <div className="cart-total">
                  <span>Total</span>
                  <span className="cart-total-price">{formatRupiah(totalPrice)}</span>
                </div>
                <button className="cart-checkout" onClick={onCheckout}>
                  Proceed to Checkout
                </button>
                <p className="cart-notice">Create an order, choose a payment method, then simulate the result.</p>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  )
}

Cart.propTypes = {
  cart: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      image: PropTypes.string.isRequired,
      priceAmount: PropTypes.number.isRequired,
      priceLabel: PropTypes.string.isRequired,
      quantity: PropTypes.number.isRequired,
    })
  ).isRequired,
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onUpdateQuantity: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onCheckout: PropTypes.func.isRequired,
  totalPrice: PropTypes.number.isRequired,
}
