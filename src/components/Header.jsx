import PropTypes from 'prop-types'

export function Header({ cartItemCount, onCartClick }) {
  return (
    <header className="header">
      <div className="header-content">
        <a href="#top" className="header-logo" aria-label="I'AM WORKS homepage">
          <img
            src="/brand/iamworks-avatar.jpg"
            alt="I'AM WORKS logo"
            className="header-logo-mark"
            width="52"
            height="52"
          />
          <span className="header-logo-copy">
            <span className="header-logo-kicker">Made in Java Island</span>
            <span className="header-logo-wordmark">I&apos;AM WORKS</span>
          </span>
        </a>
        <nav className="header-nav">
          <a href="#featured-products">Shop</a>
          <a href="#categories">Riding Gear</a>
          <a href="#brand-story">Workshop</a>
        </nav>
        <button className="cart-trigger" onClick={onCartClick} aria-label="Open cart">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path
              d="M9 2L7 6H3L8 20H16L21 6H17L15 2H9Z"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
        </button>
      </div>
    </header>
  )
}

Header.propTypes = {
  cartItemCount: PropTypes.number.isRequired,
  onCartClick: PropTypes.func.isRequired,
}
