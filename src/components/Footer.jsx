import PropTypes from 'prop-types'

export function Footer({ brand, marketplaces }) {
  const currentYear = new Date().getFullYear()
  const instagramUrl = 'https://www.instagram.com/iamworks_/'
  const whatsappUrl = 'https://api.whatsapp.com/send?phone=6282113605232'

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <div className="footer-brand-lockup">
            <img
              src="/brand/iamworks-avatar.jpg"
              alt="I'AM WORKS logo"
              className="footer-brand-mark"
              width="84"
              height="84"
            />
            <div>
              <h3 className="footer-logo">I&apos;AM WORKS</h3>
              <p className="footer-kicker">Riding gear &amp; custom helmet</p>
            </div>
          </div>
          <p className="footer-tagline">{brand?.tagline ?? 'Daily-ready apparel built for movement.'}</p>
        </div>

        <div className="footer-links">
          <div className="footer-column">
            <h4>Shop</h4>
            <ul>
              <li>
                <a href="#featured-products">Featured Drop</a>
              </li>
              <li>
                <a href="#categories">Riding Gear</a>
              </li>
              <li>
                <a href="#brand-story">Workshop Story</a>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Support</h4>
            <ul>
              <li>
                <a href={whatsappUrl} target="_blank" rel="noreferrer">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#brand-story">Shipping Info</a>
              </li>
              <li>
                <a href="#categories">Size & fit</a>
              </li>
              <li>
                <a href="#featured-products">Best sellers</a>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Company</h4>
            <ul>
              <li>
                <a href="#brand-story">About Us</a>
              </li>
              <li>
                <a href="#categories">Collections</a>
              </li>
              <li>
                <a href={instagramUrl} target="_blank" rel="noreferrer">
                  Community
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Connect</h4>
            <ul>
              {marketplaces.map((marketplace) => (
                <li key={marketplace.slug}>
                  <a href={marketplace.url} target="_blank" rel="noreferrer">
                    {marketplace.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} iam&apos;works. All rights reserved.</p>
        <div className="footer-legal">
          <a href={instagramUrl} target="_blank" rel="noreferrer">
            @iamworks_
          </a>
          <a href={whatsappUrl} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </div>
      </div>
    </footer>
  )
}

Footer.propTypes = {
  brand: PropTypes.shape({
    tagline: PropTypes.string,
  }),
  marketplaces: PropTypes.arrayOf(
    PropTypes.shape({
      slug: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
    })
  ),
}

Footer.defaultProps = {
  brand: null,
  marketplaces: [],
}
