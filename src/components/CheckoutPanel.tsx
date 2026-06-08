import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { CartItem } from '../types/catalog'
import type {
  CheckoutConfigResponse,
  CheckoutCustomerFormData,
  CheckoutFieldError,
  CheckoutOrder,
  CheckoutPaymentMethod,
} from '../types/checkout'
import {
  createCheckoutOrder,
  createPaymentSession,
  fetchCheckoutConfig,
  fetchCheckoutOrder,
  getCheckoutErrorMessage,
  getCheckoutFieldErrors,
  settleCheckoutPayment,
} from '../utils/checkout'
import { formatRupiah } from '../utils/catalog'

const emptyConfig: CheckoutConfigResponse = {
  demoNotice: '',
  shippingOrigin: '',
  shippingOptions: [],
  paymentMethods: [],
}

const initialCustomerForm: CheckoutCustomerFormData = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  notes: '',
}

const statusLabels: Record<string, string> = {
  awaiting_payment_method: 'Choose payment',
  awaiting_payment: 'Waiting for payment',
  paid: 'Paid',
  payment_failed: 'Payment failed',
  method_required: 'Method required',
  pending: 'Pending',
  failed: 'Failed',
}

interface CheckoutPanelProps {
  apiBaseUrl: string
  cart: CartItem[]
  isOpen: boolean
  onClose: () => void
  onBackToCart: () => void
  onOrderPaid: () => void
}

export function CheckoutPanel({
  apiBaseUrl,
  cart,
  isOpen,
  onClose,
  onBackToCart,
  onOrderPaid,
}: CheckoutPanelProps) {
  const [config, setConfig] = useState<CheckoutConfigResponse>(emptyConfig)
  const [isLoadingConfig, setIsLoadingConfig] = useState(false)
  const [configError, setConfigError] = useState('')
  const [customer, setCustomer] = useState<CheckoutCustomerFormData>(initialCustomerForm)
  const [selectedShippingCode, setSelectedShippingCode] = useState('')
  const [selectedMethodCode, setSelectedMethodCode] = useState('')
  const [order, setOrder] = useState<CheckoutOrder | null>(null)
  const [requestError, setRequestError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldError[]>([])
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false)
  const [isCreatingPaymentSession, setIsCreatingPaymentSession] = useState(false)
  const [isRefreshingOrder, setIsRefreshingOrder] = useState(false)
  const [isSettlingPayment, setIsSettlingPayment] = useState(false)

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.priceAmount * item.quantity, 0),
    [cart],
  )

  const selectedShipping = useMemo(
    () => config.shippingOptions.find((option) => option.code === selectedShippingCode) ?? null,
    [config.shippingOptions, selectedShippingCode],
  )

  const estimatedTotal = cartSubtotal + (selectedShipping?.fee.amount ?? 0)

  const loadConfig = useCallback(() => {
    setIsLoadingConfig(true)
    setConfigError('')

    fetchCheckoutConfig(apiBaseUrl)
      .then((data) => {
        setConfig(data)
        setSelectedShippingCode((current) => current || data.shippingOptions[0]?.code || '')
        setSelectedMethodCode((current) => current || data.paymentMethods[0]?.code || '')
      })
      .catch((error: unknown) => {
        setConfigError(getCheckoutErrorMessage(error))
      })
      .finally(() => {
        setIsLoadingConfig(false)
      })
  }, [apiBaseUrl])

  useEffect(() => {
    if (!isOpen || config.shippingOptions.length || isLoadingConfig || configError) {
      return
    }

    loadConfig()
  }, [config.shippingOptions.length, configError, isLoadingConfig, isOpen, loadConfig])

  const handleFieldChange =
    (field: keyof CheckoutCustomerFormData) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value
      setCustomer((current) => ({ ...current, [field]: value }))
    }

  const handleCreateOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!cart.length) {
      setRequestError('Add at least one item to continue to checkout.')
      return
    }

    setIsSubmittingOrder(true)
    setRequestError('')
    setFieldErrors([])

    try {
      const response = await createCheckoutOrder(apiBaseUrl, cart, customer, selectedShippingCode)
      setOrder(response.item)
      setSelectedMethodCode(
        response.availablePaymentMethods?.[0]?.code ?? config.paymentMethods[0]?.code ?? '',
      )
    } catch (error: unknown) {
      setRequestError(getCheckoutErrorMessage(error))
      setFieldErrors(getCheckoutFieldErrors(error))
    } finally {
      setIsSubmittingOrder(false)
    }
  }

  const handleCreatePaymentSession = async () => {
    if (!order) {
      return
    }

    setIsCreatingPaymentSession(true)
    setRequestError('')
    setFieldErrors([])

    try {
      const response = await createPaymentSession(apiBaseUrl, order.id, selectedMethodCode)
      setOrder(response.item)
    } catch (error: unknown) {
      setRequestError(getCheckoutErrorMessage(error))
      setFieldErrors(getCheckoutFieldErrors(error))
    } finally {
      setIsCreatingPaymentSession(false)
    }
  }

  const handleRefreshOrder = async () => {
    if (!order) {
      return
    }

    setIsRefreshingOrder(true)
    setRequestError('')

    try {
      const response = await fetchCheckoutOrder(apiBaseUrl, order.id)
      setOrder(response.item)
    } catch (error: unknown) {
      setRequestError(getCheckoutErrorMessage(error))
    } finally {
      setIsRefreshingOrder(false)
    }
  }

  const handleSettlePayment = async (outcome: 'paid' | 'failed') => {
    if (!order) {
      return
    }

    setIsSettlingPayment(true)
    setRequestError('')

    try {
      const response = await settleCheckoutPayment(apiBaseUrl, order.id, outcome)
      setOrder(response.item)

      if (outcome === 'paid') {
        onOrderPaid()
      }
    } catch (error: unknown) {
      setRequestError(getCheckoutErrorMessage(error))
    } finally {
      setIsSettlingPayment(false)
    }
  }

  const handleResetFlow = () => {
    setOrder(null)
    setRequestError('')
    setFieldErrors([])
    setSelectedMethodCode(config.paymentMethods[0]?.code ?? '')
  }

  const handleFinishCheckout = () => {
    handleResetFlow()
    onClose()
  }

  const getFieldError = (fieldName: string) =>
    fieldErrors.find((entry) => entry.field === fieldName)?.issue ?? ''

  const getStatusTone = (value: string) => {
    if (value === 'paid') return 'success'
    if (value === 'payment_failed' || value === 'failed') return 'danger'
    return 'warning'
  }

  const renderOrderSummary = (activeOrder: CheckoutOrder) => (
    <section className="checkout-card">
      <div className="checkout-card__header">
        <div>
          <p className="checkout-card__eyebrow">Order summary</p>
          <h3>{activeOrder.orderNumber}</h3>
        </div>
        <span className={`checkout-status checkout-status--${getStatusTone(activeOrder.status)}`}>
          {statusLabels[activeOrder.status] ?? activeOrder.status}
        </span>
      </div>
      <ul className="checkout-line-items">
        {activeOrder.items.map((item) => (
          <li key={`${item.productId}-${item.slug}`}>
            <div>
              <strong>{item.name}</strong>
              <span>
                {item.quantity} × {item.unitPrice.formatted}
              </span>
            </div>
            <strong>{item.lineTotal.formatted}</strong>
          </li>
        ))}
      </ul>
      <dl className="checkout-totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{activeOrder.totals.subtotal.formatted}</dd>
        </div>
        <div>
          <dt>Shipping</dt>
          <dd>{activeOrder.totals.shipping.formatted}</dd>
        </div>
        <div className="checkout-totals__grand">
          <dt>Total</dt>
          <dd>{activeOrder.totals.total.formatted}</dd>
        </div>
      </dl>
    </section>
  )

  const renderPaymentMethodCard = (method: CheckoutPaymentMethod, checked: boolean) => (
    <label
      key={method.code}
      className={`checkout-option-card${checked ? ' checkout-option-card--selected' : ''}`}
    >
      <input
        type="radio"
        name="paymentMethod"
        value={method.code}
        checked={checked}
        onChange={() => setSelectedMethodCode(method.code)}
      />
      <div>
        <div className="checkout-option-card__title">
          <span>{method.icon}</span>
          <strong>{method.label}</strong>
        </div>
        <p>{method.description}</p>
        <small>Expires in {method.expiresInMinutes} minutes</small>
      </div>
    </label>
  )

  if (!isOpen) {
    return null
  }

  return (
    <>
      <div className="checkout-overlay" onClick={onClose} aria-hidden="true"></div>
      <aside className="checkout-panel" role="dialog" aria-modal="true" aria-label="Checkout">
        <div className="checkout-panel__header">
          <div>
            <p className="checkout-panel__eyebrow">Demo checkout</p>
            <h2>Secure payment flow</h2>
          </div>
          <div className="checkout-panel__actions">
            {!order && (
              <button type="button" className="checkout-link-button" onClick={onBackToCart}>
                Back to cart
              </button>
            )}
            <button className="cart-close" onClick={onClose} aria-label="Close checkout">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        <div className="checkout-panel__content">
          {isLoadingConfig ? (
            <div className="checkout-empty-state">
              <p>Loading checkout configuration…</p>
            </div>
          ) : configError ? (
            <div className="checkout-empty-state checkout-empty-state--error">
              <p>{configError}</p>
              <button type="button" className="cart-checkout" onClick={loadConfig}>
                Retry checkout config
              </button>
            </div>
          ) : (
            <>
              <section className="checkout-card checkout-card--subtle">
                <div className="checkout-card__header checkout-card__header--stack">
                  <div>
                    <p className="checkout-card__eyebrow">Demo-safe gateway</p>
                    <h3>No external payment credentials required</h3>
                  </div>
                  <p>{config.demoNotice}</p>
                </div>
              </section>

              {requestError ? (
                <section className="checkout-card checkout-card--error" aria-live="polite">
                  <p className="checkout-card__eyebrow">Checkout error</p>
                  <h3>{requestError}</h3>
                </section>
              ) : null}

              {!order ? (
                <>
                  <section className="checkout-card">
                    <div className="checkout-card__header checkout-card__header--stack">
                      <div>
                        <p className="checkout-card__eyebrow">Cart review</p>
                        <h3>{cart.length ? `${cart.length} item(s) ready` : 'Your cart is empty'}</h3>
                      </div>
                      <p>{config.shippingOrigin}</p>
                    </div>

                    {cart.length ? (
                      <>
                        <ul className="checkout-line-items">
                          {cart.map((item) => (
                            <li key={item.id}>
                              <div>
                                <strong>{item.name}</strong>
                                <span>
                                  {item.quantity} × {item.priceLabel}
                                </span>
                              </div>
                              <strong>{formatRupiah(item.priceAmount * item.quantity)}</strong>
                            </li>
                          ))}
                        </ul>
                        <div className="checkout-estimate">
                          <span>Estimated total</span>
                          <strong>{formatRupiah(estimatedTotal)}</strong>
                        </div>
                      </>
                    ) : (
                      <p className="checkout-muted">Add a product to start the demo checkout journey.</p>
                    )}
                  </section>

                  <form className="checkout-form" onSubmit={handleCreateOrder}>
                    <section className="checkout-card">
                      <div className="checkout-card__header checkout-card__header--stack">
                        <div>
                          <p className="checkout-card__eyebrow">Customer details</p>
                          <h3>Shipping information</h3>
                        </div>
                      </div>

                      <div className="checkout-form-grid">
                        <label className="checkout-field">
                          <span>Full name</span>
                          <input value={customer.name} onChange={handleFieldChange('name')} />
                          {getFieldError('customer.name') ? (
                            <small>{getFieldError('customer.name')}</small>
                          ) : null}
                        </label>
                        <label className="checkout-field">
                          <span>Email</span>
                          <input type="email" value={customer.email} onChange={handleFieldChange('email')} />
                          {getFieldError('customer.email') ? (
                            <small>{getFieldError('customer.email')}</small>
                          ) : null}
                        </label>
                        <label className="checkout-field">
                          <span>Phone</span>
                          <input value={customer.phone} onChange={handleFieldChange('phone')} />
                          {getFieldError('customer.phone') ? (
                            <small>{getFieldError('customer.phone')}</small>
                          ) : null}
                        </label>
                        <label className="checkout-field">
                          <span>City</span>
                          <input value={customer.city} onChange={handleFieldChange('city')} />
                          {getFieldError('customer.city') ? (
                            <small>{getFieldError('customer.city')}</small>
                          ) : null}
                        </label>
                        <label className="checkout-field checkout-field--full">
                          <span>Address</span>
                          <textarea rows={3} value={customer.address} onChange={handleFieldChange('address')} />
                          {getFieldError('customer.address') ? (
                            <small>{getFieldError('customer.address')}</small>
                          ) : null}
                        </label>
                        <label className="checkout-field">
                          <span>Postal code</span>
                          <input value={customer.postalCode} onChange={handleFieldChange('postalCode')} />
                          {getFieldError('customer.postalCode') ? (
                            <small>{getFieldError('customer.postalCode')}</small>
                          ) : null}
                        </label>
                        <label className="checkout-field checkout-field--full">
                          <span>Order notes</span>
                          <textarea
                            rows={2}
                            value={customer.notes}
                            onChange={handleFieldChange('notes')}
                            placeholder="Optional sizing note, landmark, or packaging request"
                          />
                        </label>
                      </div>
                    </section>

                    <section className="checkout-card">
                      <div className="checkout-card__header checkout-card__header--stack">
                        <div>
                          <p className="checkout-card__eyebrow">Shipping method</p>
                          <h3>Choose a delivery service</h3>
                        </div>
                      </div>
                      <div className="checkout-option-list">
                        {config.shippingOptions.map((option) => (
                          <label
                            key={option.code}
                            className={`checkout-option-card${
                              option.code === selectedShippingCode ? ' checkout-option-card--selected' : ''
                            }`}
                          >
                            <input
                              type="radio"
                              name="shippingOption"
                              value={option.code}
                              checked={option.code === selectedShippingCode}
                              onChange={() => setSelectedShippingCode(option.code)}
                            />
                            <div>
                              <div className="checkout-option-card__title">
                                <strong>{option.label}</strong>
                                <span>{option.fee.formatted}</span>
                              </div>
                              <p>{option.description}</p>
                              <small>{option.eta}</small>
                            </div>
                          </label>
                        ))}
                      </div>
                      {getFieldError('shippingOptionCode') ? (
                        <p className="checkout-inline-error">{getFieldError('shippingOptionCode')}</p>
                      ) : null}
                    </section>

                    <button type="submit" className="cart-checkout" disabled={isSubmittingOrder || !cart.length}>
                      {isSubmittingOrder ? 'Creating order…' : 'Create demo order'}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  {renderOrderSummary(order)}

                  {order.payment.status === 'method_required' ? (
                    <section className="checkout-card">
                      <div className="checkout-card__header checkout-card__header--stack">
                        <div>
                          <p className="checkout-card__eyebrow">Payment method</p>
                          <h3>Select a demo channel</h3>
                        </div>
                        <p>Choose an Indonesian-style payment method to create a mock payment session.</p>
                      </div>
                      <div className="checkout-option-list">
                        {config.paymentMethods.map((method) =>
                          renderPaymentMethodCard(method, method.code === selectedMethodCode),
                        )}
                      </div>
                      <div className="checkout-action-row">
                        <button
                          type="button"
                          className="cart-checkout"
                          onClick={handleCreatePaymentSession}
                          disabled={isCreatingPaymentSession}
                        >
                          {isCreatingPaymentSession ? 'Preparing payment…' : 'Generate payment session'}
                        </button>
                        <button type="button" className="checkout-link-button" onClick={handleResetFlow}>
                          Start over
                        </button>
                      </div>
                    </section>
                  ) : (
                    <section className="checkout-card">
                      <div className="checkout-card__header">
                        <div>
                          <p className="checkout-card__eyebrow">Payment session</p>
                          <h3>{order.payment.selectedMethod?.label}</h3>
                        </div>
                        <span
                          className={`checkout-status checkout-status--${getStatusTone(order.payment.status)}`}
                        >
                          {statusLabels[order.payment.status] ?? order.payment.status}
                        </span>
                      </div>
                      <div className="checkout-payment-reference">
                        <span>Reference</span>
                        <strong>{order.payment.reference}</strong>
                      </div>
                      <p className="checkout-muted">{order.payment.summary}</p>
                      <ol className="checkout-steps">
                        {order.payment.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                      {order.payment.expiresAt ? (
                        <p className="checkout-muted">
                          Expires at {new Date(order.payment.expiresAt).toLocaleString('id-ID')}
                        </p>
                      ) : null}
                      <div className="checkout-action-row">
                        {order.payment.status === 'pending' ? (
                          <>
                            <button
                              type="button"
                              className="cart-checkout"
                              onClick={() => handleSettlePayment('paid')}
                              disabled={isSettlingPayment}
                            >
                              {isSettlingPayment ? 'Updating…' : 'Simulate paid'}
                            </button>
                            <button
                              type="button"
                              className="checkout-secondary-button"
                              onClick={() => handleSettlePayment('failed')}
                              disabled={isSettlingPayment}
                            >
                              Simulate failed
                            </button>
                          </>
                        ) : order.payment.status === 'paid' ? (
                          <button type="button" className="cart-checkout" onClick={handleFinishCheckout}>
                            Finish demo checkout
                          </button>
                        ) : (
                          <button type="button" className="cart-checkout" onClick={handleResetFlow}>
                            Create a new order
                          </button>
                        )}
                        <button
                          type="button"
                          className="checkout-link-button"
                          onClick={handleRefreshOrder}
                          disabled={isRefreshingOrder}
                        >
                          {isRefreshingOrder ? 'Refreshing…' : 'Refresh status'}
                        </button>
                      </div>
                    </section>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </aside>
    </>
  )
}
