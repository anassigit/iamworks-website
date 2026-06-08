import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import {
  companyHighlights,
  contactChannels,
  distributionSteps,
  heroMetrics,
  paymentDetails,
  productCategories,
  products,
  storyMoments,
  workshopPrograms,
} from './data/siteContent'
import { usePrefersReducedMotion } from './hooks/useGSAPAnimation'
import { useCartStore } from './hooks/useCartStore'
import { CheckoutPanel } from './components/CheckoutPanel'
import type { CartItem, CatalogProduct } from './types/catalog'
import { formatRupiah } from './utils/catalog'

type ThemeMode = 'light' | 'dark'
type AppPage = 'profile' | 'shop'

const themeStorageKey = 'iamworks-theme'
const apiBaseUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? ''

const pageNavigationItems: Array<{ href: string; label: string; page: AppPage }> = [
  { href: '#top', label: 'Company profile', page: 'profile' },
  { href: '#shop-home', label: 'Shop', page: 'shop' },
]

const profileNavigationItems = [
  { href: '#profile', label: 'Brand profile' },
  { href: '#workshop', label: 'Workshop' },
  { href: '#distribution', label: 'Distribution' },
]

const shopNavigationItems = [
  { href: '#shop-home', label: 'Overview' },
  { href: '#shop-grid', label: 'Products' },
  { href: '#shop-checkout', label: 'Checkout' },
]

const getInitialTheme = (): ThemeMode => {
  if (typeof window === 'undefined') {
    return 'dark'
  }

  const storedTheme = window.localStorage.getItem(themeStorageKey)

  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const getInitialHash = () => {
  if (typeof window === 'undefined') {
    return '#top'
  }

  return window.location.hash || '#top'
}

const getPageFromHash = (hash: string): AppPage =>
  hash.replace(/^#/, '').startsWith('shop') ? 'shop' : 'profile'

const getTargetIdFromHash = (hash: string) => hash.replace(/^#/, '') || 'top'

function App() {
  const reducedMotion = usePrefersReducedMotion()
  const shellRef = useRef<HTMLDivElement>(null)
  const featuredProductRef = useRef<HTMLDivElement>(null)
  const cartButtonRef = useRef<HTMLButtonElement>(null)
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [routeHash, setRouteHash] = useState(getInitialHash)
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(products[0] ?? null)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)

  const {
    cart,
    isCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    toggleCart,
    closeCart,
    openCart,
    clearCart,
    totalItems,
    totalPrice,
  } = useCartStore()

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') {
      return products
    }

    return products.filter((product) => product.categorySlug === activeCategory)
  }, [activeCategory])

  const categoryFilters = useMemo(
    () => [
      {
        slug: 'all',
        name: 'All lineups',
        description: 'A clean browse across the full capsule without blending it into the profile page.',
        productCount: products.length,
      },
      ...productCategories,
    ],
    []
  )

  const currentPage = useMemo(() => getPageFromHash(routeHash), [routeHash])
  const sectionNavigationItems = currentPage === 'shop' ? shopNavigationItems : profileNavigationItems
  const selectedCategory =
    categoryFilters.find((category) => category.slug === activeCategory) ?? categoryFilters[0]

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem(themeStorageKey, theme)
  }, [theme])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const syncRouteHash = () => {
      setRouteHash(window.location.hash || '#top')
    }

    window.addEventListener('hashchange', syncRouteHash)

    return () => {
      window.removeEventListener('hashchange', syncRouteHash)
    }
  }, [])

  useEffect(() => {
    if (!selectedProduct || !filteredProducts.some((product) => product.id === selectedProduct.id)) {
      setSelectedProduct(filteredProducts[0] ?? null)
    }
  }, [filteredProducts, selectedProduct])

  useEffect(() => {
    if (!isCartOpen && !isCheckoutOpen) {
      return undefined
    }

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isCheckoutOpen) {
          setIsCheckoutOpen(false)
        } else {
          closeCart()
        }
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [closeCart, isCartOpen, isCheckoutOpen])

  useEffect(() => {
    if (reducedMotion || !shellRef.current) {
      return undefined
    }

    const context = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        y: 28,
        opacity: 0,
        duration: 0.82,
        stagger: 0.12,
        ease: 'power2.out',
      })

      gsap.from('[data-card-reveal]', {
        y: 22,
        opacity: 0,
        duration: 0.68,
        delay: 0.18,
        stagger: 0.06,
        ease: 'power2.out',
      })
    }, shellRef)

    return () => {
      context.revert()
    }
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion || !featuredProductRef.current || !selectedProduct) {
      return undefined
    }

    const tween = gsap.fromTo(
      featuredProductRef.current,
      { y: 18, opacity: 0.4 },
      { y: 0, opacity: 1, duration: 0.42, ease: 'power2.out', overwrite: 'auto' }
    )

    return () => {
      tween.kill()
    }
  }, [reducedMotion, selectedProduct])

  useEffect(() => {
    if (reducedMotion || !cartButtonRef.current || totalItems === 0) {
      return undefined
    }

    const tween = gsap.fromTo(
      cartButtonRef.current,
      { scale: 1 },
      { scale: 1.08, duration: 0.16, repeat: 1, yoyo: true, ease: 'power2.out' }
    )

    return () => {
      tween.kill()
    }
  }, [reducedMotion, totalItems])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const targetId = getTargetIdFromHash(routeHash)
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    })

    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [reducedMotion, routeHash])

  const navigateToHash = (hash: string) => {
    if (typeof window === 'undefined') {
      return
    }

    if (window.location.hash === hash) {
      document.getElementById(getTargetIdFromHash(hash))?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
      return
    }

    window.location.hash = hash
  }

  const handleAddToCart = (product: CatalogProduct) => {
    addToCart(product)
    setSelectedProduct(product)
  }

  const handleInquiryRequest = () => {
    closeCart()
    navigateToHash('#distribution')
  }

  const handleStartCheckout = () => {
    closeCart()
    setIsCheckoutOpen(true)
  }

  const handleBackToCart = () => {
    setIsCheckoutOpen(false)
    openCart()
  }

  const handleCloseCheckout = () => {
    setIsCheckoutOpen(false)
  }

  const handleOrderPaid = () => {
    clearCart()
  }

  return (
    <div
      ref={shellRef}
      className="relative min-h-screen overflow-x-clip bg-stone-100 text-stone-900 transition-colors duration-300 dark:bg-[#050403] dark:text-stone-100"
    >
      <a
        href="#content"
        className="absolute left-4 top-4 z-[60] -translate-y-20 rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-stone-950 shadow-lg transition focus:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
      >
        Skip to content
      </a>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(164,130,69,0.24),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(34,23,12,0.2),_transparent_34%)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(216,195,154,0.22),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(95,70,28,0.24),_transparent_38%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[24rem] bg-[radial-gradient(circle_at_bottom,_rgba(95,70,28,0.16),_transparent_48%)] dark:bg-[radial-gradient(circle_at_bottom,_rgba(216,195,154,0.12),_transparent_44%)]" />

      <header className="sticky top-0 z-50 border-b border-black/5 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/75">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 py-3">
            <a href="#top" className="flex min-w-0 items-center gap-3 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400">
              <img
                src="/brand/iamworks-avatar.jpg"
                alt="iam'works brand mark"
                className="h-11 w-11 rounded-full border border-white/60 object-cover shadow-glow dark:border-white/10"
              />
              <div className="min-w-0">
                <p className="text-[0.65rem] uppercase tracking-[0.34em] text-brand-700 dark:text-brand-200">
                  Company profile
                </p>
                <p className="truncate font-heading text-2xl uppercase tracking-[0.18em]">
                  iam&apos;works
                </p>
              </div>
            </a>

            <div className="hidden items-center gap-4 xl:flex">
              <nav className="inline-flex rounded-full border border-black/5 bg-white/80 p-1 shadow-sm dark:border-white/10 dark:bg-white/5">
                {pageNavigationItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                      currentPage === item.page
                        ? 'bg-stone-950 text-white dark:bg-brand-500 dark:text-stone-950'
                        : 'text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-200'
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <nav className="flex items-center gap-6">
                {sectionNavigationItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                      routeHash === item.href
                        ? 'text-brand-700 dark:text-brand-200'
                        : 'text-stone-600 hover:text-brand-700 dark:text-stone-300 dark:hover:text-brand-200'
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:bg-white/5 dark:text-stone-100 dark:hover:border-brand-400 dark:hover:text-brand-100"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              >
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
                <span className="hidden sm:inline">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
              </button>

              <button
                ref={cartButtonRef}
                type="button"
                onClick={toggleCart}
                className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-black/10 bg-white/80 px-4 text-stone-800 shadow-sm transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:bg-white/5 dark:text-stone-100 dark:hover:border-brand-400 dark:hover:text-brand-100"
                aria-label={`Open inquiry cart with ${totalItems} item${totalItems === 1 ? '' : 's'}`}
              >
                <BagIcon />
                {totalItems > 0 ? (
                  <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[0.7rem] font-bold text-stone-950">
                    {totalItems}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          <div className="space-y-2 pb-3 xl:hidden">
            <nav className="flex gap-2 overflow-x-auto">
              {pageNavigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-full border px-3 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                    currentPage === item.page
                      ? 'border-brand-500 bg-brand-500 text-stone-950'
                      : 'border-black/10 bg-white/70 text-stone-600 hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-stone-300 dark:hover:border-brand-400 dark:hover:text-brand-100'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <nav className="flex gap-2 overflow-x-auto">
              {sectionNavigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-full border px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                    routeHash === item.href
                      ? 'border-brand-400 bg-brand-50 text-brand-800 dark:border-brand-400 dark:bg-brand-500/15 dark:text-brand-100'
                      : 'border-black/10 bg-white/70 text-stone-600 hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-stone-300 dark:hover:border-brand-400 dark:hover:text-brand-100'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main id="content">
        {currentPage === 'profile' ? (
          <>
            <section id="top" className="relative">
              <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr,0.95fr] lg:px-8 lg:py-24">
                <div className="space-y-8" data-hero-reveal>
                  <span className="inline-flex items-center rounded-full border border-brand-300/70 bg-brand-50/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.34em] text-brand-700 dark:border-brand-400/30 dark:bg-white/5 dark:text-brand-100">
                    Company profile first
                  </span>

                  <div className="space-y-5">
                    <p className="text-sm font-semibold uppercase tracking-[0.35em] text-stone-500 dark:text-stone-400">
                      Central Java-built uniforms, jerseys, tees, and rider essentials
                    </p>
                    <h1 className="max-w-3xl font-heading text-4xl uppercase leading-[0.92] tracking-[0.06em] text-stone-950 dark:text-stone-50 sm:text-6xl sm:tracking-[0.08em] lg:text-7xl">
                      The landing page now stays focused on the studio, not the store.
                    </h1>
                    <p className="max-w-2xl text-base leading-8 text-stone-600 dark:text-stone-300 sm:text-lg">
                      iam&apos;works now opens like a proper company profile: who the brand is, how
                      the workshop operates, and how customers move from briefing to delivery. The
                      shop lives in its own menu so buyers can browse products without interrupting
                      the story-led landing flow.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <a
                      href="#profile"
                      className="inline-flex min-h-12 items-center justify-center rounded-full bg-stone-950 px-6 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:bg-brand-500 dark:text-stone-950 dark:hover:bg-brand-400"
                    >
                      Read the company profile
                    </a>
                    <a
                      href="#shop-home"
                      className="inline-flex min-h-12 items-center justify-center rounded-full border border-black/10 bg-white/70 px-6 text-sm font-semibold text-stone-700 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:bg-white/5 dark:text-stone-100 dark:hover:border-brand-400 dark:hover:text-brand-100"
                    >
                      Open the shop page
                    </a>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3" data-card-reveal>
                    {heroMetrics.map((metric) => (
                      <article
                        key={metric.label}
                        className="rounded-3xl border border-black/5 bg-white/70 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
                      >
                        <p className="text-sm uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">
                          {metric.label}
                        </p>
                        <p className="mt-3 font-heading text-3xl uppercase tracking-[0.1em] text-stone-950 dark:text-stone-50">
                          {metric.value}
                        </p>
                        <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                          {metric.description}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-[0.9fr,1.1fr]" data-hero-reveal>
                  <article className="rounded-[2rem] border border-black/5 bg-white/75 p-5 shadow-xl backdrop-blur dark:border-white/10 dark:bg-white/5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                          Brand overview
                        </p>
                        <h2 className="mt-2 font-heading text-2xl uppercase tracking-[0.12em] sm:text-3xl sm:tracking-[0.14em]">
                          Built from workshop reality
                        </h2>
                      </div>
                      <img
                        src="/brand/iamworks-sticker.png"
                        alt="iam'works sticker"
                        className="h-16 w-16 rounded-2xl border border-black/5 bg-brand-100/60 object-cover p-2 dark:border-white/10 dark:bg-white/5"
                      />
                    </div>

                    <p className="mt-5 text-sm leading-7 text-stone-600 dark:text-stone-300">
                      The brand language is warm, mechanical, and dependable—mixing daily wear
                      comfort with club-ready graphics, workshop discipline, and a retail finish.
                    </p>

                    <div className="mt-6 space-y-3">
                      {storyMoments.slice(0, 2).map((moment) => (
                        <div
                          key={moment.title}
                          className="rounded-2xl border border-black/5 bg-stone-950/[0.03] p-4 dark:border-white/10 dark:bg-white/5"
                        >
                          <p className="text-xs uppercase tracking-[0.28em] text-stone-500 dark:text-stone-400">
                            {moment.kicker}
                          </p>
                          <p className="mt-2 text-sm font-semibold text-stone-900 dark:text-stone-100">
                            {moment.title}
                          </p>
                          <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">
                            {moment.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>

                  <article className="rounded-[2rem] border border-black/5 bg-gradient-to-br from-stone-950 via-brand-900 to-brand-700 p-5 text-white shadow-2xl dark:border-white/10">
                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.34em] text-brand-100/80">
                          Separate shop preview
                        </p>
                        <h2 className="mt-2 font-heading text-2xl uppercase tracking-[0.1em] sm:text-3xl sm:tracking-[0.12em]">
                          {selectedProduct?.name}
                        </h2>
                      </div>
                      <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs uppercase tracking-[0.18em] text-brand-50 sm:tracking-[0.24em]">
                        {selectedProduct?.categoryName}
                      </span>
                    </div>

                    <div className="mt-5 overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/20">
                      {selectedProduct ? (
                        <img
                          src={selectedProduct.image}
                          alt={selectedProduct.name}
                          className="aspect-[4/5] w-full object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {selectedProduct?.palette.map((tone) => (
                        <span
                          key={tone}
                          className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs uppercase tracking-[0.18em] text-brand-50 sm:tracking-[0.22em]"
                        >
                          {tone}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-black/15 p-4">
                      <p className="text-xs uppercase tracking-[0.28em] text-brand-100/70">
                        Shop routing note
                      </p>
                      <p className="mt-2 text-sm leading-7 text-brand-50/90">
                        Product browsing and checkout access now sit on a dedicated shop page,
                        while the landing experience keeps its company-profile rhythm.
                      </p>
                      <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="text-brand-100/70">Next step</span>
                        <a href="#shop-home" className="font-semibold text-brand-50 underline-offset-4 hover:underline">
                          Open shop page
                        </a>
                      </div>
                    </div>
                  </article>

                  <article className="rounded-[2rem] border border-black/5 bg-white/75 p-5 shadow-lg backdrop-blur md:col-span-2 dark:border-white/10 dark:bg-white/5">
                    <div className="grid gap-5 lg:grid-cols-[1.2fr,0.8fr]">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                          Experience split
                        </p>
                        <h2 className="mt-2 font-heading text-2xl uppercase tracking-[0.1em] sm:text-3xl sm:tracking-[0.12em]">
                          Profile pages tell the story first; the shop now behaves like its own mode.
                        </h2>
                        <p className="mt-4 text-sm leading-7 text-stone-600 dark:text-stone-300">
                          Profile copy, line planning, fit choices, sample handling, and
                          distribution guidance stay on the landing side. Product browsing and
                          checkout entry have been moved behind their own menu so the frontend feels
                          cleaner on every screen size.
                        </p>
                      </div>
                      <div className="rounded-[1.5rem] border border-dashed border-brand-300/70 bg-brand-50/70 p-5 dark:border-brand-400/30 dark:bg-brand-500/10">
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                          Useful for
                        </p>
                        <ul className="mt-4 space-y-3 text-sm leading-6 text-stone-700 dark:text-stone-200">
                          <li>• Company profile presentations and distributor introductions</li>
                          <li>• Buyers who want a direct shop menu without scrolling the full story</li>
                          <li>• Demo checkout access that still supports manual fulfillment workflows</li>
                        </ul>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </section>

            <section id="profile" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
              <SectionHeading
                eyebrow="Brand profile"
                title="Storytelling first, product second."
                description="This section frames iam'works as a capable partner: a studio with taste, workshop discipline, and enough product structure to support both profile decks and direct orders."
              />

              <div className="mt-10 grid gap-4 lg:grid-cols-3">
                {companyHighlights.map((item) => (
                  <article
                    key={item.title}
                    data-card-reveal
                    className="rounded-[2rem] border border-black/5 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                      {item.kicker}
                    </p>
                    <h3 className="mt-4 font-heading text-3xl uppercase tracking-[0.1em]">{item.title}</h3>
                    <p className="mt-4 text-sm leading-7 text-stone-600 dark:text-stone-300">
                      {item.description}
                    </p>
                  </article>
                ))}
              </div>

              <div className="mt-10 grid gap-6 lg:grid-cols-[0.95fr,1.05fr]">
                <article
                  data-card-reveal
                  className="rounded-[2rem] border border-black/5 bg-stone-950 p-6 text-stone-50 shadow-2xl dark:border-white/10"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.34em] text-brand-200/80">
                    Positioning summary
                  </p>
                  <h3 className="mt-4 font-heading text-3xl uppercase tracking-[0.1em] sm:text-4xl sm:tracking-[0.12em]">
                    Warm mechanical visuals, easy-to-wear silhouettes, and practical service.
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-stone-300">
                    The new frontend leans into brand depth: why the label exists, what the
                    workshop can execute, which categories are ready, and how customers can
                    distribute or pay through low-friction channels.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {['Crew merch', 'Club drops', 'Workshop uniforms', 'Retail capsules'].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.26em] text-brand-100"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>

                <div className="grid gap-4">
                  {storyMoments.map((moment) => (
                    <article
                      key={moment.title}
                      data-card-reveal
                      className="rounded-[2rem] border border-black/5 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                            {moment.kicker}
                          </p>
                          <h3 className="mt-3 text-xl font-semibold text-stone-950 dark:text-stone-50">
                            {moment.title}
                          </h3>
                        </div>
                        <span className="rounded-full border border-black/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:border-white/10 dark:text-stone-400 sm:tracking-[0.22em]">
                          {moment.period}
                        </span>
                      </div>
                      <p className="mt-4 text-sm leading-7 text-stone-600 dark:text-stone-300">
                        {moment.description}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section id="workshop" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
              <SectionHeading
                eyebrow="Workshop"
                title="A practical workflow for teams, communities, and retail partners."
                description="Instead of a pure storefront, the experience highlights sample thinking, available capacities, and the kinds of programs the workshop supports."
              />

              <div className="mt-10 grid gap-6 xl:grid-cols-[0.9fr,1.1fr]">
                <article
                  data-card-reveal
                  className="overflow-hidden rounded-[2rem] border border-black/5 bg-white/80 shadow-xl backdrop-blur dark:border-white/10 dark:bg-white/5"
                >
                  <div className="grid gap-0 lg:grid-cols-[0.95fr,1.05fr]">
                    <img
                      src="/brand/iamworks-og.jpg"
                      alt="iam'works workshop profile visual"
                      className="h-full min-h-72 w-full object-cover"
                    />
                    <div className="p-6">
                      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                        Workshop operating style
                      </p>
                      <h3 className="mt-4 font-heading text-3xl uppercase tracking-[0.1em] sm:text-4xl sm:tracking-[0.12em]">
                        Small-batch focus with enough clarity for repeatable rollouts.
                      </h3>
                      <p className="mt-4 text-sm leading-7 text-stone-600 dark:text-stone-300">
                        The workshop section now reads like a capability deck: it explains how
                        briefs are translated into fabric direction, graphics, sample approval, and
                        final distribution support.
                      </p>
                      <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        {[
                          'Sampling with mockup review',
                          'Ready-stock and made-to-order mix',
                          'Manual QC before dispatch',
                          'Marketplace handoff available',
                        ].map((point) => (
                          <div
                            key={point}
                            className="rounded-2xl border border-black/5 bg-stone-950/[0.03] px-4 py-3 text-sm text-stone-700 dark:border-white/10 dark:bg-white/5 dark:text-stone-200"
                          >
                            {point}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>

                <div className="grid gap-4 md:grid-cols-3">
                  {workshopPrograms.map((program) => (
                    <article
                      key={program.title}
                      data-card-reveal
                      className="rounded-[2rem] border border-black/5 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                        {program.kicker}
                      </p>
                      <h3 className="mt-4 font-heading text-2xl uppercase tracking-[0.1em] sm:text-3xl sm:tracking-[0.12em]">
                        {program.title}
                      </h3>
                      <p className="mt-4 text-sm leading-7 text-stone-600 dark:text-stone-300">
                        {program.description}
                      </p>
                      <ul className="mt-6 space-y-3 text-sm leading-6 text-stone-700 dark:text-stone-200">
                        {program.points.map((point) => (
                          <li key={point} className="rounded-2xl border border-black/5 px-4 py-3 dark:border-white/10">
                            {point}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section id="distribution" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
              <SectionHeading
                eyebrow="Distribution & contact"
                title="Clear hooks for ordering, distribution, and payment."
                description="The final section closes the company-profile loop: how the brand distributes, how payments are handled, and where inquiries should land."
              />

              <div className="mt-10 grid gap-4 xl:grid-cols-[1fr,1fr,1.05fr]">
                <article
                  data-card-reveal
                  className="rounded-[2rem] border border-black/5 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                    Distribution flow
                  </p>
                  <div className="mt-5 space-y-4">
                    {distributionSteps.map((step, index) => (
                      <div key={step.title} className="rounded-2xl border border-black/5 p-4 dark:border-white/10">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-stone-950">
                            {index + 1}
                          </span>
                          <h3 className="text-base font-semibold text-stone-950 dark:text-stone-50">
                            {step.title}
                          </h3>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>

                <article
                  data-card-reveal
                  className="rounded-[2rem] border border-black/5 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                    Payment hooks
                  </p>
                  <div className="mt-5 space-y-4">
                    {paymentDetails.map((detail) => (
                      <div key={detail.title} className="rounded-2xl border border-black/5 p-4 dark:border-white/10">
                        <h3 className="text-base font-semibold text-stone-950 dark:text-stone-50">
                          {detail.title}
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                          {detail.description}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-[1.5rem] border border-dashed border-brand-300/80 bg-brand-50/70 p-4 text-sm leading-6 text-stone-700 dark:border-brand-400/30 dark:bg-brand-500/10 dark:text-stone-200">
                    This frontend includes a demo-safe payment flow for presentations and testing,
                    while still supporting manual confirmation or marketplace checkout for real
                    operations.
                  </div>
                </article>

                <article
                  data-card-reveal
                  className="rounded-[2rem] border border-black/5 bg-stone-950 p-6 text-stone-50 shadow-2xl dark:border-white/10"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-200/80">
                    Contact points
                  </p>
                  <h3 className="mt-4 font-heading text-3xl uppercase tracking-[0.1em] sm:text-4xl sm:tracking-[0.12em]">
                    Ready for studio introductions, stockist talks, and direct order briefs.
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-stone-300">
                    Keep one place for company profile conversations and one practical next step for
                    buyers. These channels now sit alongside a working demo checkout flow.
                  </p>

                  <div className="mt-6 space-y-3">
                    {contactChannels.map((channel) => (
                      <a
                        key={channel.label}
                        href={channel.href}
                        className="flex items-center justify-between rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-4 transition hover:border-brand-300 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                      >
                        <div>
                          <p className="text-xs uppercase tracking-[0.28em] text-brand-100/70">
                            {channel.label}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-stone-50">{channel.value}</p>
                        </div>
                        <ArrowUpRightIcon />
                      </a>
                    ))}
                  </div>

                  <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-sm leading-6 text-stone-300">
                    Distribution note: local workshop pickups, courier dispatch, and marketplace
                    redirect can all be confirmed manually after inquiry review.
                  </div>
                </article>
              </div>
            </section>
          </>
        ) : (
          <section id="shop-home" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-4xl" data-hero-reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.34em] text-brand-700 dark:text-brand-200">
                Separate shop page
              </p>
              <h1 className="mt-4 font-heading text-4xl uppercase leading-[0.92] tracking-[0.06em] text-stone-950 dark:text-stone-50 sm:text-6xl sm:tracking-[0.08em]">
                A cleaner product grid and a dedicated shopping route.
              </h1>
              <p className="mt-5 max-w-3xl text-base leading-8 text-stone-600 dark:text-stone-300 sm:text-lg">
                The landing experience now stays company-profile-first, while this page handles
                product browsing, cart building, and checkout access in one focused flow.
              </p>
            </div>

            <div className="mt-10 grid items-start gap-6 xl:grid-cols-[minmax(0,1.2fr),minmax(18rem,0.8fr)]">
              <article
                ref={featuredProductRef}
                data-card-reveal
                className="overflow-hidden rounded-[2rem] border border-black/5 bg-white/85 p-5 shadow-xl backdrop-blur lg:p-6 dark:border-white/10 dark:bg-white/5"
              >
                {selectedProduct ? (
                  <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr),minmax(0,1.1fr)] lg:items-start">
                    <div className="overflow-hidden rounded-[1.75rem] border border-black/5 bg-stone-950/[0.03] dark:border-white/10 dark:bg-black/20">
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.name}
                        className="aspect-[5/6] w-full object-cover"
                      />
                    </div>

                    <div className="flex h-full flex-col">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
                            Featured product
                          </p>
                          <h2 className="mt-3 font-heading text-3xl uppercase tracking-[0.1em] text-stone-950 dark:text-stone-50 sm:text-4xl sm:tracking-[0.12em]">
                            {selectedProduct.name}
                          </h2>
                        </div>
                        <span className="rounded-full border border-black/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:border-white/10 dark:text-stone-400 sm:tracking-[0.22em]">
                          {selectedProduct.stockStatus.replace('-', ' ')}
                        </span>
                      </div>

                      <p className="mt-6 text-sm leading-7 text-stone-600 dark:text-stone-300">
                        {selectedProduct.description}
                      </p>

                      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                        <SpecCard label="Fit" value={selectedProduct.fit} />
                        <SpecCard label="Price cue" value={selectedProduct.priceLabel} />
                        <SpecCard label="Sizes" value={selectedProduct.sizes.join(', ')} />
                        <SpecCard label="Palette" value={selectedProduct.palette.join(', ')} />
                      </dl>

                      {selectedProduct.rating ? (
                        <div className="mt-6 rounded-[1.5rem] border border-dashed border-brand-300/80 bg-brand-50/70 p-4 text-sm leading-6 text-stone-700 dark:border-brand-400/30 dark:bg-brand-500/10 dark:text-stone-200">
                          Rated {selectedProduct.rating.average.toFixed(1)} / 5 across{' '}
                          {selectedProduct.rating.count} recent orders and sample reviews.
                        </div>
                      ) : null}

                      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(selectedProduct)}
                          className="inline-flex min-h-12 items-center justify-center rounded-full bg-stone-950 px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:bg-brand-500 dark:text-stone-950 dark:hover:bg-brand-400"
                        >
                          Add to cart
                        </button>
                        <button
                          type="button"
                          onClick={toggleCart}
                          className="inline-flex min-h-12 items-center justify-center rounded-full border border-black/10 bg-white/70 px-6 text-sm font-semibold text-stone-700 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:bg-white/5 dark:text-stone-100 dark:hover:border-brand-400 dark:hover:text-brand-100"
                        >
                          Review cart
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToHash('#distribution')}
                          className="inline-flex min-h-12 items-center justify-center rounded-full border border-black/10 bg-white/70 px-6 text-sm font-semibold text-stone-700 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:bg-white/5 dark:text-stone-100 dark:hover:border-brand-400 dark:hover:text-brand-100"
                        >
                          Delivery & payment info
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </article>

              <aside
                id="shop-checkout"
                data-card-reveal
                className="rounded-[2rem] border border-black/5 bg-stone-950 p-6 text-stone-50 shadow-2xl dark:border-white/10 xl:sticky xl:top-28"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-200/80">
                  Checkout access
                </p>
                <h2 className="mt-4 font-heading text-3xl uppercase tracking-[0.12em]">
                  Cart and demo checkout stay one tap away.
                </h2>
                <p className="mt-4 text-sm leading-7 text-stone-300">
                  Shop browsing is now separate, but the inquiry cart, demo checkout, and contact
                  handoff are still easy to reach from here.
                </p>

                <dl className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
                    <dt className="text-xs uppercase tracking-[0.24em] text-brand-100/70">Items in cart</dt>
                    <dd className="mt-2 font-heading text-3xl uppercase tracking-[0.1em]">{totalItems}</dd>
                  </div>
                  <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
                    <dt className="text-xs uppercase tracking-[0.24em] text-brand-100/70">Current subtotal</dt>
                    <dd className="mt-2 text-lg font-semibold text-stone-50">{formatRupiah(totalPrice)}</dd>
                  </div>
                </dl>

                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    onClick={toggleCart}
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand-500 px-6 text-sm font-semibold text-stone-950 transition hover:bg-brand-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
                  >
                    {totalItems > 0 ? 'Open cart' : 'Start with the cart'}
                  </button>
                  <button
                    type="button"
                    onClick={handleStartCheckout}
                    disabled={cart.length === 0}
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/10 px-6 text-sm font-semibold text-stone-50 transition hover:border-brand-300 hover:text-brand-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Go to demo checkout
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToHash('#distribution')}
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/10 px-6 text-sm font-semibold text-stone-50 transition hover:border-brand-300 hover:text-brand-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
                  >
                    Contact & distribution notes
                  </button>
                </div>

                <div className="mt-6 rounded-[1.5rem] border border-dashed border-white/15 bg-white/5 p-4 text-sm leading-6 text-stone-300">
                  Need the company story again? Switch back to the company profile menu without
                  losing the cart.
                </div>
              </aside>
            </div>

            <div id="shop-grid" className="mt-10 flex flex-wrap gap-3">
              {categoryFilters.map((category) => (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => setActiveCategory(category.slug)}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                    activeCategory === category.slug
                      ? 'border-brand-500 bg-brand-500 text-stone-950 shadow-lg'
                      : 'border-black/10 bg-white/70 text-stone-700 hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-stone-200 dark:hover:border-brand-400 dark:hover:text-brand-100'
                  }`}
                  aria-pressed={activeCategory === category.slug}
                >
                  {category.name}
                  <span className="ml-2 rounded-full bg-black/5 px-2 py-0.5 text-xs dark:bg-white/10">
                    {category.productCount ?? 0}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 max-w-3xl text-sm leading-7 text-stone-600 dark:text-stone-300">
              {selectedCategory.description}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isActive={selectedProduct?.id === product.id}
                  onSelect={setSelectedProduct}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-black/5 bg-white/70 py-8 backdrop-blur dark:border-white/10 dark:bg-stone-950/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 text-sm text-stone-600 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 dark:text-stone-300">
          <div>
            <p className="font-heading text-2xl uppercase tracking-[0.16em] text-stone-950 dark:text-stone-50">
              iam&apos;works
            </p>
            <p className="mt-1 max-w-2xl">
              Company-profile-first frontend rebuild with a dedicated shop page, responsive product
              grid, and direct checkout access.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            {[...pageNavigationItems, ...sectionNavigationItems].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="font-medium transition hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:hover:text-brand-100"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </footer>

      <CartDrawer
        cart={cart}
        isOpen={isCartOpen}
        onClose={closeCart}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
        onRequestInquiry={handleInquiryRequest}
        onStartCheckout={handleStartCheckout}
        totalPrice={totalPrice}
      />
      <CheckoutPanel
        apiBaseUrl={apiBaseUrl}
        cart={cart}
        isOpen={isCheckoutOpen}
        onClose={handleCloseCheckout}
        onBackToCart={handleBackToCart}
        onOrderPaid={handleOrderPaid}
      />
    </div>
  )
}

interface SectionHeadingProps {
  eyebrow: string
  title: string
  description: string
}

function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.34em] text-brand-700 dark:text-brand-200">
        {eyebrow}
      </p>
      <h2 className="mt-4 font-heading text-4xl uppercase tracking-[0.12em] text-stone-950 dark:text-stone-50 sm:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-base leading-8 text-stone-600 dark:text-stone-300">{description}</p>
    </div>
  )
}

interface SpecCardProps {
  label: string
  value: string
}

function SpecCard({ label, value }: SpecCardProps) {
  return (
    <div className="rounded-[1.5rem] border border-black/5 bg-stone-950/[0.03] p-4 dark:border-white/10 dark:bg-white/5">
      <dt className="text-xs font-semibold uppercase tracking-[0.28em] text-stone-500 dark:text-stone-400">
        {label}
      </dt>
      <dd className="mt-2 text-sm font-medium text-stone-900 dark:text-stone-100">{value}</dd>
    </div>
  )
}

interface ProductCardProps {
  product: CatalogProduct
  isActive: boolean
  onSelect: (product: CatalogProduct) => void
  onAddToCart: (product: CatalogProduct) => void
}

function ProductCard({ product, isActive, onSelect, onAddToCart }: ProductCardProps) {
  return (
    <article
      data-card-reveal
      className={`flex h-full flex-col rounded-[2rem] border bg-white/80 p-4 shadow-sm backdrop-blur transition sm:p-5 dark:bg-white/5 ${
        isActive
          ? 'border-brand-500 shadow-glow dark:border-brand-400'
          : 'border-black/5 hover:border-brand-300 dark:border-white/10 dark:hover:border-brand-400'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      >
        <div className="overflow-hidden rounded-[1.5rem] border border-black/5 bg-stone-950/[0.03] dark:border-white/10 dark:bg-black/20">
          <img src={product.image} alt={product.name} className="aspect-[5/6] w-full object-cover" loading="lazy" />
        </div>
        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-700 dark:text-brand-200">
              {product.categoryName}
            </p>
            <h3 className="mt-2 text-lg font-semibold text-stone-950 dark:text-stone-50">
              {product.name}
            </h3>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-black/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:border-white/10 dark:text-stone-400">
            {product.priceLabel}
          </span>
        </div>
      </button>

      <p className="mt-4 text-sm leading-6 text-stone-600 dark:text-stone-300">{product.description}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {product.palette.map((tone) => (
          <span
            key={tone}
            className="rounded-full border border-black/10 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-stone-500 dark:border-white/10 dark:text-stone-400"
          >
            {tone}
          </span>
        ))}
      </div>

      <div className="mt-auto flex flex-wrap gap-3 pt-5">
        <button
          type="button"
          onClick={() => onAddToCart(product)}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-stone-950 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:bg-brand-500 dark:text-stone-950 dark:hover:bg-brand-400"
        >
          Add to cart
        </button>
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-black/10 px-4 text-sm font-semibold text-stone-700 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:text-stone-100 dark:hover:border-brand-400 dark:hover:text-brand-100"
        >
          {isActive ? 'Selected' : 'Inspect'}
        </button>
      </div>
    </article>
  )
}

interface CartDrawerProps {
  cart: CartItem[]
  isOpen: boolean
  onClose: () => void
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
  onRequestInquiry: () => void
  onStartCheckout: () => void
  totalPrice: number
}

function CartDrawer({
  cart,
  isOpen,
  onClose,
  onUpdateQuantity,
  onRemove,
  onRequestInquiry,
  onStartCheckout,
  totalPrice,
}: CartDrawerProps) {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.focus()
    }
  }, [isOpen])

  return (
    <div
      className={`fixed inset-0 z-[70] transition ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        onClick={onClose}
        className={`absolute inset-0 h-full w-full bg-stone-950/45 backdrop-blur-sm transition ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        aria-label="Close inquiry cart overlay"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-cart-title"
        tabIndex={-1}
        className={`absolute right-0 top-0 flex h-full w-full max-w-xl flex-col border-l border-black/5 bg-stone-50 shadow-2xl transition duration-300 focus:outline-none dark:border-white/10 dark:bg-stone-950 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-black/5 px-5 py-4 dark:border-white/10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-700 dark:text-brand-200">
              Inquiry cart
            </p>
            <h2 id="inquiry-cart-title" className="mt-2 font-heading text-3xl uppercase tracking-[0.12em]">
              Build your order brief
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-black/10 text-stone-700 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:text-stone-100 dark:hover:border-brand-400 dark:hover:text-brand-100"
            aria-label="Close inquiry cart"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {cart.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-brand-300/80 bg-brand-50/70 p-6 text-sm leading-7 text-stone-700 dark:border-brand-400/30 dark:bg-brand-500/10 dark:text-stone-200">
              Add selected products to the inquiry cart. This drawer is designed as a lightweight
              handoff into either direct contact or the demo checkout flow.
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[2rem] border border-black/5 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-white/5"
                >
                  <div className="flex gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-28 w-24 rounded-[1.25rem] border border-black/5 object-cover dark:border-white/10"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-700 dark:text-brand-200">
                            {item.categoryName}
                          </p>
                          <h3 className="mt-2 text-base font-semibold text-stone-950 dark:text-stone-50">
                            {item.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          className="rounded-full border border-black/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:text-stone-400 dark:hover:border-brand-400 dark:hover:text-brand-100"
                        >
                          Remove
                        </button>
                      </div>

                      <p className="mt-3 text-sm text-stone-600 dark:text-stone-300">{item.priceLabel}</p>

                      <div className="mt-4 flex items-center justify-between gap-4">
                        <div className="inline-flex items-center rounded-full border border-black/10 bg-white/70 p-1 dark:border-white/10 dark:bg-white/5">
                          <QuantityButton onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} label={`Decrease quantity for ${item.name}`}>
                            −
                          </QuantityButton>
                          <span className="min-w-10 text-center text-sm font-semibold">{item.quantity}</span>
                          <QuantityButton onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} label={`Increase quantity for ${item.name}`}>
                            +
                          </QuantityButton>
                        </div>
                        <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                          {formatRupiah(item.priceAmount * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-black/5 px-5 py-5 dark:border-white/10">
          <div className="flex items-center justify-between text-sm text-stone-600 dark:text-stone-300">
            <span>Estimated subtotal</span>
            <span className="font-semibold text-stone-950 dark:text-stone-50">{formatRupiah(totalPrice)}</span>
          </div>
          <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
            You can continue to contact-first handling or open the demo checkout with shipping and
            payment simulation.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onStartCheckout}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-stone-950 px-6 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:bg-brand-500 dark:text-stone-950 dark:hover:bg-brand-400"
              disabled={cart.length === 0}
            >
              Proceed to demo checkout
            </button>
            <button
              type="button"
              onClick={onRequestInquiry}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-black/10 px-6 text-sm font-semibold text-stone-700 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:text-stone-100 dark:hover:border-brand-400 dark:hover:text-brand-100"
              disabled={cart.length === 0}
            >
              Continue to contact info
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-black/10 px-6 text-sm font-semibold text-stone-700 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-white/10 dark:text-stone-100 dark:hover:border-brand-400 dark:hover:text-brand-100"
            >
              Keep browsing
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

interface QuantityButtonProps {
  children: string
  label: string
  onClick: () => void
}

function QuantityButton({ children, label, onClick }: QuantityButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full text-lg font-semibold text-stone-700 transition hover:bg-brand-100 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:text-stone-100 dark:hover:bg-brand-500/20 dark:hover:text-brand-100"
      aria-label={label}
    >
      {children}
    </button>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path
        d="M12 4V2m0 20v-2m8-8h2M2 12H4m13.657 5.657 1.414 1.414M4.929 4.929l1.414 1.414m11.314-1.414-1.414 1.414M6.343 17.657l-1.414 1.414M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path
        d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  )
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path
        d="M6 8h12l-1 11H7L6 8Zm3 0V7a3 3 0 1 1 6 0v1"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  )
}

function ArrowUpRightIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path
        d="M7 17 17 7m0 0H9m8 0v8"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path
        d="M6 6 18 18M18 6 6 18"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  )
}

export default App
