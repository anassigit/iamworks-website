import type { MoneyValue } from './catalog'

export interface CheckoutFieldError {
  field: string
  issue: string
}

export interface CheckoutCustomerFormData {
  name: string
  email: string
  phone: string
  address: string
  city: string
  postalCode: string
  notes: string
}

export interface CheckoutShippingOption {
  code: string
  provider: string
  service: string
  label: string
  description: string
  eta: string
  fee: MoneyValue & { currency: string }
}

export interface CheckoutPaymentMethod {
  code: string
  type: 'bank_transfer' | 'e_wallet' | 'qris'
  label: string
  description: string
  icon: string
  expiresInMinutes: number
}

export interface CheckoutConfigResponse {
  demoNotice: string
  shippingOrigin: string
  shippingOptions: CheckoutShippingOption[]
  paymentMethods: CheckoutPaymentMethod[]
}

export interface CheckoutOrderItem {
  productId: string
  slug: string
  name: string
  quantity: number
  unitPrice: MoneyValue & { currency: string }
  lineTotal: MoneyValue & { currency: string }
}

export interface CheckoutOrder {
  id: string
  orderNumber: string
  status: 'awaiting_payment_method' | 'awaiting_payment' | 'paid' | 'payment_failed'
  currency: string
  customer: CheckoutCustomerFormData
  shipping: CheckoutShippingOption & { origin: string }
  items: CheckoutOrderItem[]
  totals: {
    subtotal: MoneyValue & { currency: string }
    shipping: MoneyValue & { currency: string }
    total: MoneyValue & { currency: string }
  }
  payment: {
    status: 'method_required' | 'pending' | 'paid' | 'failed'
    selectedMethod: CheckoutPaymentMethod | null
    sessionId: string | null
    reference: string | null
    summary: string | null
    steps: string[]
    expiresAt: string | null
    settledAt: string | null
    outcome: 'paid' | 'failed' | null
  }
  demo: {
    safe: boolean
    message: string
  }
  timeline: Array<{
    status: string
    note: string
    at: string
  }>
  createdAt: string
  updatedAt: string
}

export interface CheckoutOrderResponse {
  item: CheckoutOrder
  availablePaymentMethods?: CheckoutPaymentMethod[]
}
