import React, { useState } from 'react';
import { Bell, Shield, ShoppingBag, Store, User, Wrench, Package, X } from 'lucide-react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { CatalogSection } from './components/CatalogSection';
import { NotificationDrawer } from './components/NotificationDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OrderHistoryView } from './components/OrderHistoryView';
import { PortalAuthView } from './components/PortalAuthView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ServiceBookingView } from './components/ServiceBookingView';
import { StoreProvider, useStore } from './context/StoreContext';
import { HERO_IMAGE } from './data/catalog';

type ViewTab = 'shop' | 'service' | 'orders' | 'portal' | 'admin';

const AppShell: React.FC = () => {
  const {
    currentUser,
    isApprovedDealer,
    cartCount,
    unreadNotificationCount,
    activeToast,
    dismissToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<ViewTab>('shop');
  const [cartOpen, setCartOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems: Array<{ id: ViewTab; label: string }> = [
    { id: 'shop', label: 'Catalog' },
    { id: 'service', label: 'Service' },
    { id: 'orders', label: 'Orders' },
    { id: 'portal', label: 'Portal' },
    { id: 'admin', label: 'Admin' },
  ];

  const scrollToCatalog = () => {
    setActiveTab('shop');
    setTimeout(() => {
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-0">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            AquaPure
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-sky-700 text-slate-900'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (Cart) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Cart</span>
              <span className="font-mono-tabular">({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Workspace Context Strip (Role, Alerts, PWA Install) */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('portal')}
              className="font-medium text-slate-900 hover:underline whitespace-nowrap shrink-0"
            >
              {currentUser.businessName || currentUser.name}
            </button>
            <span aria-hidden="true">·</span>
            <span className="capitalize font-medium text-sky-800">
              {currentUser.role}
              {currentUser.role === 'dealer' ? ` (${currentUser.dealerStatus})` : ''}
            </span>
            {isApprovedDealer && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 font-medium">Wholesale Rates Active</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <Bell className="h-3.5 w-3.5 text-sky-700" />
              <span>Alerts</span>
              {unreadNotificationCount > 0 && (
                <span className="font-mono-tabular font-semibold text-sky-800">
                  ({unreadNotificationCount})
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('portal')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Switch Role
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Canvas */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {activeTab === 'shop' && (
          <div className="space-y-10">
            {/* Hero Section: Balanced 2-Column Split */}
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
              <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
                <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6 lg:p-12">
                  <p className="text-xs font-medium text-sky-800">
                    RO Systems · Wholesale Supply · Onsite Service
                  </p>
                  <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                    Pure hydration engineered for homes and dealers.
                  </h1>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    Browse 54 certified purifiers, dispensers, booster pumps, membranes, and spares.
                    Approved dealers unlock instant wholesale margins; homeowners book certified
                    technician visits in seconds.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={scrollToCatalog}
                      className="min-h-[46px] rounded-xl bg-sky-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap shrink-0"
                    >
                      Browse 54 Products
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('service')}
                      className="min-h-[46px] rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      Book Technician
                    </button>
                  </div>
                </div>

                <div className="relative min-h-[240px] bg-slate-100 lg:col-span-6">
                  <img
                    src={HERO_IMAGE}
                    alt="AquaPure countertop RO water purifier in modern kitchen"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover lg:absolute lg:inset-0"
                  />
                </div>
              </div>
            </section>

            {/* 4-Column Capability Strip below Hero */}
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="font-mono-tabular text-xl font-bold text-slate-900">54 SKUs</p>
                <p className="mt-1 text-xs text-slate-600">
                  Purifiers, dispensers, pumps, membranes & spares
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="font-mono-tabular text-xl font-bold text-slate-900">22–34% Off</p>
                <p className="mt-1 text-xs text-slate-600">
                  Approved Dealer wholesale rates & MOQ tiers
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="font-mono-tabular text-xl font-bold text-slate-900">Test Mode</p>
                <p className="mt-1 text-xs text-slate-600">
                  Razorpay sandbox UPI, Card & NetBanking flow
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="font-mono-tabular text-xl font-bold text-slate-900">OSM Pins</p>
                <p className="mt-1 text-xs text-slate-600">
                  Free OpenStreetMap location lookup & service tracking
                </p>
              </div>
            </section>

            {/* 54-Item Product Catalog */}
            <CatalogSection />
          </div>
        )}

        {activeTab === 'service' && <ServiceBookingView />}
        {activeTab === 'orders' && <OrderHistoryView />}
        {activeTab === 'portal' && (
          <PortalAuthView
            onNavigateToShop={() => setActiveTab('shop')}
            onNavigateToAdmin={() => setActiveTab('admin')}
          />
        )}
        {activeTab === 'admin' && <AdminDashboardView />}
      </main>

      {/* Clean Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-semibold text-slate-900">AquaPure Hydro Systems</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>Customer, Dealer & Operations Platform</span>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('shop')}
              className="hover:text-slate-900"
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('service')}
              className="hover:text-slate-900"
            >
              Service Desk
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('portal')}
              className="hover:text-slate-900"
            >
              Dealer Partner Portal
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="hover:text-slate-900"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-5 items-center border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe md:hidden"
      >
        {(
          [
            { id: 'shop', label: 'Shop', icon: Store },
            { id: 'service', label: 'Service', icon: Wrench },
            { id: 'orders', label: 'Orders', icon: Package },
            { id: 'portal', label: 'Portal', icon: User },
            { id: 'admin', label: 'Admin', icon: Shield },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active ? 'text-sky-700' : 'text-slate-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Live Push Notification Toast */}
      {activeToast && (
        <div className="fixed bottom-20 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white shadow-xl md:bottom-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-sky-300">{activeToast.channel}</p>
              <p className="mt-0.5 text-sm font-semibold">{activeToast.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{activeToast.body}</p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <CartCheckoutDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOrderComplete={() => setActiveTab('orders')}
      />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
