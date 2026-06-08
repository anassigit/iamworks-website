import type {
  CatalogApiResponse,
  CatalogProduct,
  CatalogState,
  MoneyValue,
  RawCatalogProduct,
} from '../types/catalog'

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const categoryColors: Record<string, [string, string]> = {
  't-shirts': ['#090705', '#5f461c'],
  outerwear: ['#0b0a08', '#806137'],
  bottoms: ['#090705', '#413321'],
  womens: ['#110d09', '#7b5b33'],
  'sport-uniform': ['#0a0907', '#4b5a27'],
}

const encodeSvg = (value: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(value.replace(/\s+/g, ' ').trim())}`

const resolveMoneyAmount = (value?: number | Partial<MoneyValue> | null) => {
  if (typeof value === 'number') {
    return value
  }

  return value?.amount ?? 0
}

const resolveMoneyLabel = (value?: number | Partial<MoneyValue> | null) => {
  if (typeof value === 'number') {
    return formatRupiah(value)
  }

  return value?.formatted ?? formatRupiah(value?.amount ?? 0)
}

export const formatRupiah = (amount: number) => rupiahFormatter.format(amount)

export const createProductImage = (product: RawCatalogProduct) => {
  const [from, to] = categoryColors[product.category?.slug ?? ''] ?? ['#090705', '#5f461c']
  const palette = product.palette?.join(' / ') ?? product.category?.name ?? "iam'works"

  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" role="img" aria-label="${product.name}">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${from}" />
          <stop offset="100%" stop-color="${to}" />
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#bg)" />
      <rect x="42" y="42" width="716" height="916" rx="28" fill="rgba(0,0,0,0.28)" stroke="rgba(216,195,154,0.22)" />
      <rect x="72" y="96" width="220" height="38" rx="19" fill="rgba(216,195,154,0.16)" />
      <text x="102" y="122" fill="#d8c39a" font-size="20" font-family="Inter,Segoe UI,sans-serif" letter-spacing="4">I'AM WORKS</text>
      <text x="72" y="200" fill="rgba(255,255,255,0.72)" font-size="26" font-family="Inter,Segoe UI,sans-serif" letter-spacing="6">RIDER SUPPLY</text>
      <text x="72" y="700" fill="#f5efe4" font-size="66" font-weight="700" font-family="Inter,Segoe UI,sans-serif">${product.name}</text>
      <text x="72" y="760" fill="rgba(255,255,255,0.82)" font-size="28" font-family="Inter,Segoe UI,sans-serif">${palette}</text>
      <text x="72" y="820" fill="rgba(255,255,255,0.72)" font-size="24" font-family="Inter,Segoe UI,sans-serif">${product.fit ?? 'Daily ready fit'}</text>
      <text x="72" y="880" fill="rgba(216,195,154,0.92)" font-size="24" font-family="Inter,Segoe UI,sans-serif" letter-spacing="3">MADE IN JAVA ISLAND</text>
      <text x="72" y="932" fill="#f5efe4" font-size="42" font-weight="600" font-family="Inter,Segoe UI,sans-serif">${resolveMoneyLabel(product.price)}</text>
    </svg>
  `)
}

export const normalizeProduct = (product: RawCatalogProduct): CatalogProduct => {
  const priceAmount = resolveMoneyAmount(product.price)

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.shortDescription ?? product.description ?? '',
    priceAmount,
    priceLabel: resolveMoneyLabel(product.price),
    compareAtLabel: product.compareAt?.formatted ?? null,
    image: product.image ?? createProductImage(product),
    fit: product.fit ?? 'Relaxed fit',
    palette: product.palette ?? [],
    sizes: product.sizes ?? [],
    stockStatus: product.stockStatus ?? 'ready-stock',
    categoryName: product.category?.name ?? '',
    categorySlug: product.category?.slug ?? '',
    rating: product.rating ?? null,
    marketplaces: product.marketplaces ?? [],
  }
}

export const normalizeCatalogResponse = (data: CatalogApiResponse): CatalogState => ({
  hero: data.hero ?? null,
  brand: data.brand ?? null,
  categories: data.categories ?? [],
  collections: data.collections ?? [],
  marketplaces: data.marketplaces ?? data.brand?.marketplaces ?? [],
  stats: data.stats ?? data.brand?.stats ?? null,
  products: (data.featuredProducts ?? data.products ?? []).map(normalizeProduct),
})
