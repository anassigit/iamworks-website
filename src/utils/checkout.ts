import type { CartItem } from '../types/catalog'
import type {
  CheckoutConfigResponse,
  CheckoutCustomerFormData,
  CheckoutFieldError,
  CheckoutOrderResponse,
} from '../types/checkout'

interface CheckoutApiError extends Error {
  fields?: CheckoutFieldError[]
}

const requestJson = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  })

  const payload = (await response.json().catch(() => null)) as
    | { message?: string; details?: { fields?: CheckoutFieldError[] } }
    | null

  if (!response.ok) {
    const error = new Error(payload?.message ?? `Request failed with status ${response.status}.`) as CheckoutApiError
    error.fields = payload?.details?.fields ?? []
    throw error
  }

  return payload as T
}

const toCheckoutPayload = (cart: CartItem[], customer: CheckoutCustomerFormData, shippingOptionCode: string) => ({
  customer,
  shippingOptionCode,
  items: cart.map((item) => ({
    productId: item.id,
    quantity: item.quantity,
  })),
})

export const fetchCheckoutConfig = (apiBaseUrl: string) =>
  requestJson<CheckoutConfigResponse>(`${apiBaseUrl}/api/checkout/config`)

export const createCheckoutOrder = (
  apiBaseUrl: string,
  cart: CartItem[],
  customer: CheckoutCustomerFormData,
  shippingOptionCode: string,
) =>
  requestJson<CheckoutOrderResponse>(`${apiBaseUrl}/api/checkout/orders`, {
    method: 'POST',
    body: JSON.stringify(toCheckoutPayload(cart, customer, shippingOptionCode)),
  })

export const createPaymentSession = (apiBaseUrl: string, orderId: string, methodCode: string) =>
  requestJson<CheckoutOrderResponse>(`${apiBaseUrl}/api/checkout/orders/${orderId}/payment-session`, {
    method: 'POST',
    body: JSON.stringify({ methodCode }),
  })

export const settleCheckoutPayment = (apiBaseUrl: string, orderId: string, outcome: 'paid' | 'failed') =>
  requestJson<CheckoutOrderResponse>(`${apiBaseUrl}/api/checkout/orders/${orderId}/payment-session/settle`, {
    method: 'POST',
    body: JSON.stringify({ outcome }),
  })

export const fetchCheckoutOrder = (apiBaseUrl: string, orderId: string) =>
  requestJson<CheckoutOrderResponse>(`${apiBaseUrl}/api/checkout/orders/${orderId}`)

export const getCheckoutErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'The checkout request could not be completed.'

export const getCheckoutFieldErrors = (error: unknown) =>
  error instanceof Error && 'fields' in error && Array.isArray((error as CheckoutApiError).fields)
    ? (((error as CheckoutApiError).fields ?? []) as CheckoutFieldError[])
    : []
