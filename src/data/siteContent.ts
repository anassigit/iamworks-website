import type { CatalogCategory, CatalogProduct, RawCatalogProduct } from '../types/catalog'
import { normalizeProduct } from '../utils/catalog'

export const heroMetrics = [
  {
    label: 'Profile angle',
    value: 'Studio first',
    description: 'The homepage now explains the brand, workshop, and offer before sending buyers into a separate shop page.',
  },
  {
    label: 'Order model',
    value: 'Separate shop + checkout',
    description: 'Users can browse, shortlist, then continue into manual confirmation or marketplace handoff.',
  },
  {
    label: 'Availability',
    value: 'Ready + made to order',
    description: 'Selected lines stay visible with a working demo checkout for product, shipping, and payment flow previews.',
  },
] as const

export const companyHighlights = [
  {
    kicker: 'Brand foundation',
    title: 'Garage-born visual identity',
    description:
      'iam\'works is presented as a rider-oriented brand with calm confidence, durable graphics, and a clear connection to workshop culture.',
  },
  {
    kicker: 'Business framing',
    title: 'Company profile clarity',
    description:
      'The rebuild gives teams, distributors, and stockists a quick read on positioning, capabilities, and the style of products the studio can support.',
  },
  {
    kicker: 'Commerce support',
    title: 'Shop as separate route',
    description:
      'The storefront now lives behind its own menu with a cleaner grid and direct cart-to-checkout access.',
  },
] as const

export const storyMoments = [
  {
    kicker: 'Milestone 01',
    title: 'Started from daily workshop wear',
    period: 'Early phase',
    description:
      'The label began by translating the feel of worn-in workshop uniforms into graphic tees and practical outer layers for rider communities.',
  },
  {
    kicker: 'Milestone 02',
    title: 'Expanded into crews, clubs, and event capsules',
    period: 'Growth',
    description:
      'Small-batch jobs added coordinated jerseys, pit shirts, and accessories so clubs and teams could launch cohesive kits without overcomplicated ordering.',
  },
  {
    kicker: 'Milestone 03',
    title: 'Balanced profile building with lightweight retail',
    period: 'Current',
    description:
      'The current experience blends company profile storytelling, selected products, and a lightweight demo checkout that still supports manual confirmation for larger orders.',
  },
] as const

export const workshopPrograms = [
  {
    kicker: 'Program',
    title: 'Profile capsules',
    description:
      'Short runs for launches, exhibitions, or business intros where the story of the brand matters as much as the sell-through.',
    points: ['Launch tees and overshirts', 'Brand profile merchandise', 'Unified visual language'],
  },
  {
    kicker: 'Program',
    title: 'Crew systems',
    description:
      'Uniform-minded apparel for service teams, builders, pit crews, and riding communities that need daily usability and repeatability.',
    points: ['Name and role customization', 'Flexible size breaks', 'Rider-friendly fabrics'],
  },
  {
    kicker: 'Program',
    title: 'Retail support',
    description:
      'Selected ready-stock pieces and story-led product pages make it easier to pitch capsules to retailers or distributors.',
    points: ['Lookbook-style selection', 'Marketplace handoff option', 'Manual QC and dispatch notes'],
  },
] as const

export const distributionSteps = [
  {
    title: 'Brief and lineup selection',
    description:
      'Customers review the profile, shortlist product directions, and add sample items to the cart before continuing into the demo checkout.',
  },
  {
    title: 'Confirmation and production path',
    description:
      'The workshop confirms whether each request should continue as ready-stock, small batch, or made-to-order.',
  },
  {
    title: 'Dispatch or marketplace handoff',
    description:
      'Orders can continue through the built-in demo checkout, direct arrangement, courier dispatch, local pickup, or a marketplace redirect when needed.',
  },
] as const

export const paymentDetails = [
  {
    title: 'Demo gateway flow',
    description:
      'The frontend now includes a safe demo gateway with shipping selection, Indonesian-style payment methods, and status simulation for presentations or internal testing.',
  },
  {
    title: 'Marketplace redirect',
    description:
      'When needed, confirmed products can be mirrored into a marketplace checkout flow so buyers get the payment method they prefer.',
  },
  {
    title: 'Corporate and team orders',
    description:
      'For crew uniforms or distributor packs, the profile still supports invoice-based or manually confirmed payment after sample approval and quantity confirmation.',
  },
] as const

export const contactChannels = [
  {
    label: 'Email',
    value: 'studio@iamworks.example',
    href: 'mailto:studio@iamworks.example',
  },
  {
    label: 'WhatsApp demo',
    value: '+62 821-1360-5232',
    href: 'https://wa.me/6282113605232',
  },
  {
    label: 'Studio profile deck',
    value: 'Request via contact form handoff',
    href: '#top',
  },
] as const

export const productCategories: CatalogCategory[] = [
  {
    slug: 'graphic-tees',
    name: 'Graphic tees',
    description: 'Easy daily silhouettes with garage-led graphics and soft handfeel cotton.',
    productCount: 2,
  },
  {
    slug: 'rider-jerseys',
    name: 'Rider jerseys',
    description: 'Technical jerseys for club rides, event kits, and workshop crew uniforms.',
    productCount: 2,
  },
  {
    slug: 'outer-layers',
    name: 'Outer layers',
    description: 'Overshirts, light jackets, and utility-led layers for workshop and commute use.',
    productCount: 2,
  },
]

const rawProducts: RawCatalogProduct[] = [
  {
    id: 'iw-tee-garage',
    slug: 'garage-signature-tee',
    name: 'Garage Signature Tee',
    image: '/products/garage-signature-tee.svg',
    shortDescription:
      'Heavyweight cotton tee with front chest lockup and oversized back print inspired by service manuals.',
    price: 265000,
    fit: 'Boxy regular fit',
    palette: ['Onyx', 'Bone', 'Camel ink'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stockStatus: 'ready-stock',
    category: productCategories[0],
    rating: { average: 4.8, count: 128 },
  },
  {
    id: 'iw-tee-route',
    slug: 'route-marker-tee',
    name: 'Route Marker Tee',
    image: '/products/route-marker-tee.svg',
    shortDescription:
      'Midweight tee for ride days with reflective back hit, soft rib collar, and understated front graphic.',
    price: 249000,
    fit: 'Relaxed fit',
    palette: ['Washed black', 'Stone', 'Signal yellow'],
    sizes: ['S', 'M', 'L', 'XL'],
    stockStatus: 'ready-stock',
    category: productCategories[0],
    rating: { average: 4.7, count: 84 },
  },
  {
    id: 'iw-jersey-rally',
    slug: 'weekend-rally-jersey',
    name: 'Weekend Rally Jersey',
    image: '/products/weekend-rally-jersey.svg',
    shortDescription:
      'Breathable long-sleeve jersey with club graphics, panel sleeves, and easy personalization zones.',
    price: 379000,
    fit: 'Athletic ride fit',
    palette: ['Black sand', 'Rust', 'Ivory'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stockStatus: 'made-to-order',
    category: productCategories[1],
    rating: { average: 4.9, count: 63 },
  },
  {
    id: 'iw-jersey-crew',
    slug: 'pit-crew-jersey',
    name: 'Pit Crew Jersey',
    image: '/products/pit-crew-jersey.svg',
    shortDescription:
      'Workshop team jersey for events or daily service use, ready for name sets and back numbering.',
    price: 395000,
    fit: 'Regular performance fit',
    palette: ['Charcoal', 'Copper', 'Warm grey'],
    sizes: ['M', 'L', 'XL', 'XXL'],
    stockStatus: 'made-to-order',
    category: productCategories[1],
    rating: { average: 4.8, count: 42 },
  },
  {
    id: 'iw-outer-coverall',
    slug: 'service-overshirt',
    name: 'Service Overshirt',
    image: '/products/service-overshirt.svg',
    shortDescription:
      'Structured overshirt with patch pockets, tonal embroidery, and enough room for layering on or off the bike.',
    price: 489000,
    fit: 'Structured relaxed fit',
    palette: ['Workshop navy', 'Grease khaki', 'Black'],
    sizes: ['M', 'L', 'XL'],
    stockStatus: 'small-batch',
    category: productCategories[2],
    rating: { average: 4.9, count: 31 },
  },
  {
    id: 'iw-outer-vest',
    slug: 'touring-utility-vest',
    name: 'Touring Utility Vest',
    image: '/products/touring-utility-vest.svg',
    shortDescription:
      'Layering vest with modular front pockets, quick-release trims, and brand story patches for capsule drops.',
    price: 515000,
    fit: 'Adjustable utility fit',
    palette: ['Ink', 'Tobacco', 'Stone webbing'],
    sizes: ['One size', 'L/XL'],
    stockStatus: 'small-batch',
    category: productCategories[2],
    rating: { average: 4.7, count: 19 },
  },
]

export const products: CatalogProduct[] = rawProducts.map(normalizeProduct)
