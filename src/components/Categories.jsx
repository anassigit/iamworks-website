import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from '../hooks/useGSAPAnimation'

gsap.registerPlugin(ScrollTrigger)

export function Categories({ categories }) {
  const sectionRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return

    const ctx = gsap.context(() => {
      gsap.from('.category-card', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
        opacity: 0,
        scale: 0.9,
        y: 30,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power2.out',
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReducedMotion, categories])

  return (
    <section id="categories" className="categories" ref={sectionRef}>
      <div className="section-header">
        <span className="section-label">Categories</span>
        <h2 className="section-title">Explore by Category</h2>
      </div>
      <div className="categories-grid">
        {categories.map((category) => (
          <article
            key={category.slug}
            className="category-card"
            style={category.accent ? { borderColor: `${category.accent}55` } : undefined}
          >
            <h3 className="category-title">{category.name}</h3>
            <p className="category-description">{category.description}</p>
            <a href="#featured-products" className="category-link">
              {category.productCount ?? 0} styles available →
            </a>
          </article>
        ))}
      </div>
    </section>
  )
}

Categories.propTypes = {
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      slug: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      description: PropTypes.string.isRequired,
      productCount: PropTypes.number,
      accent: PropTypes.string,
    })
  ).isRequired,
}
