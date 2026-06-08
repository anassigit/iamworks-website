import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from '../hooks/useGSAPAnimation'

gsap.registerPlugin(ScrollTrigger)

export function TrustBadges() {
  const sectionRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return

    const ctx = gsap.context(() => {
      gsap.from('.trust-badge', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion])

  const badges = [
    { icon: '🏍️', text: 'Riding gear and custom helmet focus' },
    { icon: '📦', text: 'Ready stock and weekday dispatch' },
    { icon: '💬', text: 'WhatsApp ordering and size help' },
    { icon: '🛍️', text: 'Trusted on Shopee, Tokopedia, and TikTok Shop' },
  ]

  return (
    <section className="trust-badges" ref={sectionRef}>
      <div className="trust-grid">
        {badges.map((badge, index) => (
          <div key={index} className="trust-badge">
            <span className="trust-icon">{badge.icon}</span>
            <span className="trust-text">{badge.text}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
