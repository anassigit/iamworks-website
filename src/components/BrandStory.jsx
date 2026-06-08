import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from '../hooks/useGSAPAnimation'

gsap.registerPlugin(ScrollTrigger)

export function BrandStory({ brand, stats }) {
  const sectionRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return

    const ctx = gsap.context(() => {
      // Scroll-triggered reveal animation
      gsap.from('.brand-story-content > *', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  return (
    <section id="brand-story" className="brand-story" ref={sectionRef}>
      <div className="brand-story-shell">
        <div className="brand-story-content">
          <span className="section-label">Workshop story</span>
          <h2 className="section-title">{brand?.tagline ?? 'Where craft meets culture'}</h2>
          <p className="brand-story-text">
            {brand?.story ??
              "iam'works creates modern uniforms for daily movement, blending clean silhouettes with reliable marketplace fulfillment."}
          </p>
          <p className="brand-story-text">
            {brand?.shipping?.dispatchWindow ??
              'Orders confirmed early are prepared for same-day dispatch so every drop feels fast and dependable.'}
          </p>
          <div className="brand-stats">
            <div className="brand-stat">
              <span className="stat-number">{brand?.founded ?? 2021}</span>
              <span className="stat-label">Made in Java Island</span>
            </div>
            <div className="brand-stat">
              <span className="stat-number">{stats?.readyStockCount ?? 0}</span>
              <span className="stat-label">Ready-stock rider fits</span>
            </div>
            <div className="brand-stat">
              <span className="stat-number">{stats?.marketplaceCount ?? 3}</span>
              <span className="stat-label">Active marketplaces</span>
            </div>
          </div>
        </div>

        <aside className="brand-story-panel">
          <img
            src="/brand/iamworks-avatar.jpg"
            alt="I'AM WORKS workshop logo"
            className="brand-story-logo"
            width="220"
            height="220"
          />
          <p className="brand-story-panel-label">Stay wild and free</p>
          <p className="brand-story-panel-copy">
            Handmade custom helmets, rider-ready apparel, and an identity shaped by Indonesian motorbike culture.
          </p>
          <a
            href="https://www.instagram.com/iamworks_/"
            target="_blank"
            rel="noreferrer"
            className="brand-story-panel-link"
          >
            Explore @iamworks_
          </a>
        </aside>
      </div>
    </section>
  )
}

BrandStory.propTypes = {
  brand: PropTypes.shape({
    founded: PropTypes.number,
    story: PropTypes.string,
    tagline: PropTypes.string,
    shipping: PropTypes.shape({
      dispatchWindow: PropTypes.string,
    }),
  }),
  stats: PropTypes.shape({
    marketplaceCount: PropTypes.number,
    readyStockCount: PropTypes.number,
  }),
}

BrandStory.defaultProps = {
  brand: null,
  stats: null,
}
