import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import gsap from 'gsap'
import { usePrefersReducedMotion } from '../hooks/useGSAPAnimation'

export function Hero({ hero, marketplaces, stats, isCatalogAvailable }) {
  const heroRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const whatsappUrl = 'https://api.whatsapp.com/send?phone=6282113605232'

  useEffect(() => {
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.from('.hero-copy > *', {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
      })

      gsap.from('.hero-visual', {
        opacity: 0,
        x: 40,
        duration: 0.9,
        delay: 0.25,
        ease: 'power3.out',
      })
    }, heroRef)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  const scrollToProducts = (e) => {
    e.preventDefault()
    document.getElementById('featured-products')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="hero" ref={heroRef} id="top">
      <div className="hero-content hero-layout">
        <div className="hero-copy">
          <div className="hero-eyebrow">Riding gear &amp; custom helmet</div>
          <div className="hero-brand-lockup">
            <img
              src="/brand/iamworks-avatar.jpg"
              alt="I'AM WORKS logo"
              className="hero-brand-mark"
              width="92"
              height="92"
            />
            <div>
              <p className="hero-brand-caption">Official mark from @iamworks_</p>
              <h1 className="hero-title">
                {hero?.headline ?? 'Built for riders who stay wild and free.'}
              </h1>
            </div>
          </div>
          <p className="hero-description">
            {hero?.subheadline ??
              "I'AM WORKS creates motorbike apparel, ready-stock riding gear, and handmade custom helmets from Java for Indonesia's street and workshop culture."}
          </p>
          <div className="hero-actions">
            <button className="hero-cta" onClick={scrollToProducts}>
              Shop featured gear
            </button>
            <a
              className="hero-secondary-link"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              Chat WhatsApp
            </a>
          </div>
          <div className="hero-meta">
            {(stats
              ? [
                  `${stats.skuCount} ready SKUs`,
                  `${stats.marketplaceCount} marketplace channels`,
                  stats.priceRange?.formatted,
                ]
              : ['Ready-stock riding gear', 'Indonesia-wide shipping', 'Marketplace trusted']
            )
              .filter(Boolean)
              .map((item) => (
                <span key={item} className="hero-meta-pill">
                  {item}
                </span>
              ))}
          </div>
          <div className="hero-marketplaces" aria-label="Marketplace presence">
            {marketplaces.map((marketplace) => (
              <a
                key={marketplace.slug}
                className="hero-marketplace-link"
                href={marketplace.url}
                target="_blank"
                rel="noreferrer"
              >
                {marketplace.name}
              </a>
            ))}
            {!isCatalogAvailable && (
              <span className="hero-marketplace-link hero-marketplace-link--muted">Catalog syncing</span>
            )}
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-visual-frame">
            <img
              src="/brand/iamworks-og.jpg"
              alt=""
              className="hero-visual-image"
              width="1200"
              height="630"
            />
            <div className="hero-visual-badge">
              <span>Central Java</span>
              <span>15K Instagram community</span>
            </div>
          </div>
          <div className="hero-visual-card">
            <p className="hero-visual-label">Brand direction</p>
            <p className="hero-visual-text">
              Authentic apparel supply with handmade custom helmets and workshop-rooted rider culture.
            </p>
          </div>
        </div>
      </div>
      <div className="hero-overlay"></div>
    </section>
  )
}

Hero.propTypes = {
  hero: PropTypes.shape({
    headline: PropTypes.string,
    subheadline: PropTypes.string,
  }),
  marketplaces: PropTypes.arrayOf(
    PropTypes.shape({
      slug: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
    })
  ),
  stats: PropTypes.shape({
    skuCount: PropTypes.number,
    marketplaceCount: PropTypes.number,
    priceRange: PropTypes.shape({
      formatted: PropTypes.string,
    }),
  }),
  isCatalogAvailable: PropTypes.bool.isRequired,
}

Hero.defaultProps = {
  hero: null,
  marketplaces: [],
  stats: null,
}
