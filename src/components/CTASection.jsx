import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from '../hooks/useGSAPAnimation'

gsap.registerPlugin(ScrollTrigger)

export function CTASection({ marketplaces }) {
  const sectionRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const whatsappUrl = 'https://api.whatsapp.com/send?phone=6282113605232'

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return

    const ctx = gsap.context(() => {
      gsap.from('.cta-content > *', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
        opacity: 0,
        y: 30,
        duration: 0.7,
        stagger: 0.15,
        ease: 'power3.out',
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  return (
    <section className="cta-section" ref={sectionRef}>
      <div className="cta-content">
        <h2 className="cta-title">Need a faster way to order?</h2>
        <p className="cta-text">
          Contact iam&apos;works directly for rider fit questions, custom helmet requests, and ready-stock
          recommendations before you check out.
        </p>
        <div className="cta-actions">
          <a href={whatsappUrl} target="_blank" rel="noreferrer" className="newsletter-button">
            Chat WhatsApp
          </a>
          <a
            href="https://www.instagram.com/iamworks_/"
            target="_blank"
            rel="noreferrer"
            className="hero-secondary-link cta-secondary-link"
          >
            View Instagram
          </a>
        </div>
        <div className="cta-marketplaces">
          {marketplaces.map((marketplace) => (
            <a key={marketplace.slug} href={marketplace.url} target="_blank" rel="noreferrer">
              Shop on {marketplace.name}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

CTASection.propTypes = {
  marketplaces: PropTypes.arrayOf(
    PropTypes.shape({
      slug: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
    })
  ),
}

CTASection.defaultProps = {
  marketplaces: [],
}
