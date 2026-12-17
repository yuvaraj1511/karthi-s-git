import React, { useState } from 'react';
import { BellRing, Check, PackageCheck, ShieldAlert, Users, Wrench, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus, ServiceStatus, UserRole } from '../types';

type AdminTab = 'orders' | 'dealers' | 'service' | 'inventory';

const TECHNICIANS = [
  'Karthik M. (Senior RO Tech)',
  'Prakash S. (Commercial Plant Spec)',
  'Arvind K. (Installation Lead)',
  'Deepak R. (Pump & Valve Specialist)',
];

export const AdminDashboardView: React.FC = () => {
  const {
    currentUser,
    orders,
    users,
    services,
    products,
    updateOrderStatus,
    updateDealerStatus,
    updateServiceBooking,
    restockProduct,
    sendCustomPushBroadcast,
    switchAccount,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('orders');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [broadcastRole, setBroadcastRole] = useState<UserRole | 'all'>('all');

  if (currentUser.role !== 'admin') {
    const adminAcc = users.find((u) => u.role === 'admin');
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center max-w-xl mx-auto">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">Admin Access Required</h2>
        <p className="mt-1 text-sm text-slate-600">
          Switch to the Admin Operations account to manage orders, approve dealers, and assign service technicians.
        </p>
        {adminAcc && (
          <button
            type="button"
            onClick={() => switchAccount(adminAcc.id)}
            className="mt-5 min-h-[44px] rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800"
          >
            Switch to Admin Desk
          </button>
        )}
      </div>
    );
  }

  const dealers = users.filter((u) => u.role === 'dealer');
  const pendingDealersCount = dealers.filter((d) => d.dealerStatus === 'pending').length;
  const openServicesCount = services.filter((s) => s.status !== 'Completed').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastBody.trim()) return;
    sendCustomPushBroadcast(broadcastTitle.trim(), broadcastBody.trim(), broadcastRole);
    setBroadcastTitle('');
    setBroadcastBody('');
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Gross Order Volume</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">{orders.length} orders logged</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Pending Dealers</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {pendingDealersCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">{dealers.length} total partners</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Active Service Tickets</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {openServicesCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">{services.length} total requests</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Low Stock SKUs</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {products.filter((p) => p.stock < 15).length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across {products.length} catalog items</p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 pb-3">
        {(
          [
            { id: 'orders', label: `Orders (${orders.length})`, icon: PackageCheck },
            { id: 'dealers', label: `Dealers (${pendingDealersCount} pending)`, icon: Users },
            { id: 'service', label: `Service Desk (${openServicesCount})`, icon: Wrench },
            { id: 'inventory', label: 'Inventory & Push', icon: BellRing },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-slate-900">{order.id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize font-medium text-sky-800">{order.orderType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{order.userName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{order.city}</span>
                </div>
                <p className="text-xs text-slate-600">
                  {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                </p>
                <p className="font-mono-tabular text-[11px] text-slate-500">
                  {order.paymentMethod} · {order.paymentId} · ₹{order.totalAmount.toLocaleString('en-IN')}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label className="text-xs font-medium text-slate-500" htmlFor={`ord-${order.id}`}>
                  Status
                </label>
                <select
                  id={`ord-${order.id}`}
                  value={order.status}
                  onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  {(['Placed', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'] as OrderStatus[]).map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: DEALER APPROVALS */}
      {tab === 'dealers' && (
        <div className="space-y-4">
          {dealers.map((dealer) => (
            <div
              key={dealer.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-900 text-sm">
                    {dealer.businessName || dealer.name}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold capitalize ${
                      dealer.dealerStatus === 'approved'
                        ? 'text-emerald-700'
                        : dealer.dealerStatus === 'rejected'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {dealer.dealerStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Contact: {dealer.name} ({dealer.phone}) · {dealer.email}
                </p>
                <p className="font-mono-tabular text-xs text-slate-500">
                  GSTIN: {dealer.gstin || 'Pending'} · {dealer.city}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={dealer.dealerStatus === 'approved'}
                  onClick={() => updateDealerStatus(dealer.id, 'approved')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-40 whitespace-nowrap"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  disabled={dealer.dealerStatus === 'rejected'}
                  onClick={() => updateDealerStatus(dealer.id, 'rejected')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-40 whitespace-nowrap"
                >
                  <X className="h-3.5 w-3.5" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: SERVICE DESK */}
      {tab === 'service' && (
        <div className="space-y-4">
          {services.map((ticket) => (
            <div
              key={ticket.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-slate-900">{ticket.id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-900">{ticket.serviceType}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {ticket.preferredDate} ({ticket.preferredSlot})
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {ticket.customerName} ({ticket.customerPhone}) · {ticket.purifierModel}
                </p>
                <p className="text-xs text-slate-500">
                  {ticket.address}, {ticket.city} — {ticket.notes}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label="Assign technician"
                  value={ticket.assignedTechnician || ''}
                  onChange={(e) =>
                    updateServiceBooking(
                      ticket.id,
                      ticket.status === 'Requested' ? 'Technician Assigned' : ticket.status,
                      e.target.value || undefined
                    )
                  }
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-sky-600 focus:outline-none"
                >
                  <option value="">Assign Technician...</option>
                  {TECHNICIANS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Update ticket status"
                  value={ticket.status}
                  onChange={(e) =>
                    updateServiceBooking(
                      ticket.id,
                      e.target.value as ServiceStatus,
                      ticket.assignedTechnician
                    )
                  }
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  {(['Requested', 'Technician Assigned', 'In Progress', 'Completed'] as ServiceStatus[]).map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: INVENTORY & PUSH BROADCAST */}
      {tab === 'inventory' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleBroadcast}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div>
                <h3 className="text-base font-semibold text-slate-900">Send Push Notification</h3>
                <p className="text-xs text-slate-500">
                  Dispatches alert to customer or dealer notification feeds
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Audience</label>
                <select
                  value={broadcastRole}
                  onChange={(e) => setBroadcastRole(e.target.value as UserRole | 'all')}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="all">All Users (Customers + Dealers)</option>
                  <option value="customer">Retail Customers Only</option>
                  <option value="dealer">Approved Dealers Only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Alert Title</label>
                <input
                  type="text"
                  required
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="e.g. Monsoon Pre-Filter Drive"
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Message</label>
                <textarea
                  rows={3}
                  required
                  value={broadcastBody}
                  onChange={(e) => setBroadcastBody(e.target.value)}
                  placeholder="Share dispatch schedule, AMC offer, or wholesale restock update..."
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-800"
              >
                Dispatch Push Alert
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Catalog Stock Control</h3>
                <span className="font-mono-tabular text-xs text-slate-500">54 SKUs</span>
              </div>
              <div className="max-h-[440px] overflow-y-auto divide-y divide-slate-100">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{p.name}</p>
                      <p className="font-mono-tabular text-slate-500">
                        {p.sku} · Retail ₹{p.customerPrice.toLocaleString('en-IN')} · Dealer ₹
                        {p.dealerPrice.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`font-mono-tabular font-semibold ${
                          p.stock < 15 ? 'text-amber-700' : 'text-slate-700'
                        }`}
                      >
                        {p.stock} units
                      </span>
                      <button
                        type="button"
                        onClick={() => restockProduct(p.id, 25)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
                      >
                        +25
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
