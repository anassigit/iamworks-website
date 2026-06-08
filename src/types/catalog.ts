export interface MoneyValue {
  amount: number
  formatted: string
}

export interface Marketplace {
  slug: string
  name: string
  url: string
}

export interface CatalogStats {
  skuCount?: number
  marketplaceCount?: number
  readyStockCount?: number
  priceRange?: {
    formatted?: string
  } | null
  [key: string]: unknown
}

export interface CatalogCategory {
  slug: string
  name: string
  description?: string
  productCount?: number
  accent?: string
}

export interface CatalogHero {
  headline?: string
  subheadline?: string
  [key: string]: unknown
}

export interface CatalogBrand {
  founded?: number
  story?: string
  tagline?: string
  shipping?: {
    dispatchWindow?: string
    [key: string]: unknown
  } | null
  marketplaces?: Marketplace[]
  stats?: CatalogStats | null
  [key: string]: unknown
}

export interface RawCatalogProduct {
  id: string
  slug: string
  name: string
  image?: string
  shortDescription?: string
  description?: string
  price?: Partial<MoneyValue> | number | null
  compareAt?: Partial<MoneyValue> | null
  fit?: string
  palette?: string[]
  sizes?: string[]
  stockStatus?: string
  category?: Partial<CatalogCategory> | null
  rating?: {
    average: number
    count: number
  } | null
  marketplaces?: Marketplace[]
}

export interface CatalogProduct {
  id: string
  slug: string
  name: string
  description: string
  priceAmount: number
  priceLabel: string
  compareAtLabel: string | null
  image: string
  fit: string
  palette: string[]
  sizes: string[]
  stockStatus: string
  categoryName: string
  categorySlug: string
  rating: {
    average: number
    count: number
  } | null
  marketplaces: Marketplace[]
}

export interface CartItem extends CatalogProduct {
  quantity: number
}

export interface CatalogState {
  hero: CatalogHero | null
  brand: CatalogBrand | null
  categories: CatalogCategory[]
  collections: unknown[]
  marketplaces: Marketplace[]
  products: CatalogProduct[]
  stats: CatalogStats | null
}

export interface CatalogApiResponse {
  hero?: CatalogHero | null
  brand?: CatalogBrand | null
  categories?: CatalogCategory[]
  collections?: unknown[]
  marketplaces?: Marketplace[]
  stats?: CatalogStats | null
  featuredProducts?: RawCatalogProduct[]
  products?: RawCatalogProduct[]
}
