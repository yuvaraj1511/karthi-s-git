import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GeoLocation, Order } from '../types';
import { OSMLocationPicker } from './OSMLocationPicker';
import { ProductVisual } from './ProductVisual';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  onOrderComplete: () => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  open,
  onClose,
  onOrderComplete,
}) => {
  const {
    cart,
    products,
    currentUser,
    isApprovedDealer,
    getEffectivePrice,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
  } = useStore();

  const [step, setStep] = useState<'cart' | 'checkout' | 'razorpay' | 'receipt'>('cart');
  const [address, setAddress] = useState(currentUser.address);
  const [city, setCity] = useState(currentUser.city);
  const [pincode, setPincode] = useState('560038');
  const [phone, setPhone] = useState(currentUser.phone);
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('Razorpay Test (UPI)');
  const [location, setLocation] = useState<GeoLocation>({
    lat: 12.9716,
    lng: 77.5946,
    label: currentUser.city || 'Bengaluru Central',
  });
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    setAddress(currentUser.address);
    setCity(currentUser.city);
    setPhone(currentUser.phone);
  }, [currentUser]);

  if (!open) return null;

  const gstAmount = Math.round(cartSubtotal * 0.18);
  const shippingFee = isApprovedDealer || cartSubtotal >= 4999 || cartSubtotal === 0 ? 0 : 199;
  const grandTotal = cartSubtotal + gstAmount + shippingFee;

  const handleClose = () => {
    setStep('cart');
    setCompletedOrder(null);
    onClose();
  };

  const handleProceedPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'Cash on Delivery') {
      const ord = placeOrder({
        shippingAddress: address,
        city,
        pincode,
        phone,
        location,
        paymentMethod,
        paymentId: `cod_${Date.now().toString(36)}`,
      });
      setCompletedOrder(ord);
      setStep('receipt');
      return;
    }
    setStep('razorpay');
  };

  const handleSimulateRazorpaySuccess = () => {
    setProcessingPayment(true);
    setTimeout(() => {
      const payId = `pay_test_${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
      const ord = placeOrder({
        shippingAddress: address,
        city,
        pincode,
        phone,
        location,
        paymentMethod,
        paymentId: payId,
      });
      setProcessingPayment(false);
      setCompletedOrder(ord);
      setStep('receipt');
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-sky-700" />
            <h2 className="text-base font-semibold text-slate-900">
              {step === 'cart' && (isApprovedDealer ? 'Wholesale Order Cart' : 'Your Cart')}
              {step === 'checkout' && 'Delivery & Payment'}
              {step === 'razorpay' && 'Razorpay Test Checkout'}
              {step === 'receipt' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart drawer"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <ShoppingBag className="h-10 w-10 text-slate-300" />
                  <p className="mt-3 text-sm font-medium text-slate-900">Your cart is empty</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add purifiers, membranes, booster pumps, or spares from the catalog.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => {
                    const product = products.find((p) => p.id === item.productId);
                    if (!product) return null;
                    const price = getEffectivePrice(product);
                    return (
                      <div
                        key={product.id}
                        className="flex gap-3.5 rounded-xl border border-slate-200 bg-white p-3"
                      >
                        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          <ProductVisual
                            src={product.image}
                            alt={product.name}
                            category={product.category}
                            sku={product.sku}
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-mono-tabular text-slate-500">{product.sku}</p>
                              <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                                {product.name}
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              aria-label="Remove item"
                              className="p-1 text-slate-400 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center rounded-lg border border-slate-200">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                                className="h-8 w-8 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                −
                              </button>
                              <span className="w-8 text-center font-mono-tabular text-xs font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                                className="h-8 w-8 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                +
                              </button>
                            </div>
                            <span className="font-mono-tabular text-sm font-semibold text-slate-900">
                              ₹{(price * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleProceedPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {isApprovedDealer ? 'Warehouse / Shop Address' : 'Delivery Address'}
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">PIN Code</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-tabular text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <OSMLocationPicker
                value={location}
                onChange={setLocation}
                onAddressSuggest={(addr, c) => {
                  if (addr) setAddress(addr);
                  if (c) setCity(c);
                }}
              />

              <div>
                <label className="block text-xs font-medium text-slate-700">Payment Mode</label>
                <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      'Razorpay Test (UPI)',
                      'Razorpay Test (Card)',
                      'Razorpay Test (NetBanking)',
                      'Cash on Delivery',
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMethod(mode)}
                      className={`min-h-[42px] rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        paymentMethod === mode
                          ? 'border-sky-700 bg-sky-50 text-sky-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}

          {step === 'razorpay' && (
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-medium text-sky-800">Razorpay Test Gateway</p>
                  <p className="mt-0.5 font-mono-tabular text-xs text-slate-500">
                    Key: rzp_test_AquaPureZeroKYC
                  </p>
                </div>
                <CreditCard className="h-6 w-6 text-sky-700" />
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Merchant</span>
                  <span className="font-medium text-slate-900">AquaPure Hydro Systems</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Method</span>
                  <span className="font-medium text-slate-900">{paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Payable Amount</span>
                  <span className="font-mono-tabular text-base font-bold text-slate-900">
                    ₹{grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-sky-200 bg-white p-3.5 text-xs text-slate-600">
                <div className="flex items-center gap-2 font-medium text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-sky-700" />
                  Sandbox Test Mode (₹0 Real Charge)
                </div>
                <p className="mt-1 leading-relaxed">
                  Authorizing this sandbox payment generates a test transaction token and confirms your{' '}
                  {isApprovedDealer ? 'wholesale bulk' : 'customer'} order immediately.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={processingPayment}
                  onClick={handleSimulateRazorpaySuccess}
                  className="min-h-[46px] w-full rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
                >
                  {processingPayment
                    ? 'Authorizing Test Payment...'
                    : `Authorize ₹${grandTotal.toLocaleString('en-IN')} (Test Success)`}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Back to Shipping Details
                </button>
              </div>
            </div>
          )}

          {step === 'receipt' && completedOrder && (
            <div className="space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-700" />
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Order {completedOrder.id} Confirmed
                  </h3>
                  <p className="text-xs text-slate-600">
                    Receipt dispatched via EmailJS & TextBee SMS log
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Order Type</span>
                  <span className="font-medium capitalize text-slate-900">
                    {completedOrder.orderType}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Ref</span>
                  <span className="font-mono-tabular text-slate-900">{completedOrder.paymentId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Location Pin</span>
                  <span className="text-slate-900">{completedOrder.location.label}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-semibold">
                  <span className="text-slate-900">Total Paid (incl. 18% GST)</span>
                  <span className="font-mono-tabular text-slate-900">
                    ₹{completedOrder.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOrderComplete();
                }}
                className="min-h-[44px] w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Track in Order History
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {(step === 'cart' || step === 'checkout') && cart.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono-tabular">₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (18% Tax Invoice)</span>
                <span className="font-mono-tabular">₹{gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-mono-tabular">
                  {shippingFee === 0 ? 'Free' : `₹${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold text-slate-900">
                <span>Total Payable</span>
                <span className="font-mono-tabular">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 min-h-[46px] w-full rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-800"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="min-h-[46px] rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="min-h-[46px] flex-1 rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-800"
                >
                  Continue to Payment
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
