import React from 'react';
import { MapPin, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types';

const STATUS_STEPS: OrderStatus[] = ['Placed', 'Confirmed', 'Dispatched', 'Delivered'];

export const OrderHistoryView: React.FC = () => {
  const { orders, currentUser } = useStore();

  const visibleOrders =
    currentUser.role === 'admin'
      ? orders
      : orders.filter((o) => o.userId === currentUser.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            {currentUser.role === 'dealer' ? 'Bulk Order History' : 'Order History & Tracking'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Real-time dispatch milestones, GST receipts, and Razorpay Test transaction records.
          </p>
        </div>
        <span className="font-mono-tabular text-xs text-slate-500">
          {visibleOrders.length} orders
        </span>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-medium text-slate-900">No orders placed yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Items purchased via the catalog will appear here with tracking and GST invoice details.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleOrders.map((order) => {
            const currentIdx = STATUS_STEPS.indexOf(order.status);

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        {order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{order.orderType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {order.paymentMethod} <span aria-hidden="true">·</span>{' '}
                      <span className="font-mono-tabular">{order.paymentId}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono-tabular text-lg font-semibold text-slate-900">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </p>
                    <p
                      className={`text-xs font-semibold ${
                        order.status === 'Delivered'
                          ? 'text-emerald-700'
                          : order.status === 'Cancelled'
                          ? 'text-rose-700'
                          : 'text-sky-700'
                      }`}
                    >
                      {order.status}
                    </p>
                  </div>
                </div>

                {/* Progress Steps */}
                {order.status !== 'Cancelled' && (
                  <div className="grid grid-cols-4 gap-2">
                    {STATUS_STEPS.map((stepName, idx) => {
                      const done = idx <= currentIdx;
                      return (
                        <div key={stepName} className="space-y-1.5">
                          <div
                            className={`h-1.5 w-full rounded-full ${
                              done ? 'bg-sky-700' : 'bg-slate-200'
                            }`}
                          />
                          <p
                            className={`text-[11px] font-medium ${
                              done ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {stepName}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Line Items */}
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50 px-3.5">
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${item.productId}`}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">{item.name}</p>
                        <p className="font-mono-tabular text-slate-500">
                          {item.sku} · Qty {item.quantity} × ₹{item.unitPrice.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <span className="font-mono-tabular font-semibold text-slate-900 shrink-0">
                        ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {order.shippingAddress}, {order.city} – {order.pincode}
                    </span>
                  </div>
                  <span className="font-mono-tabular">
                    GST ₹{order.gstAmount.toLocaleString('en-IN')} included
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
