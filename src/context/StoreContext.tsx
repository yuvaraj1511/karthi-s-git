import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/catalog';
import {
  AppNotification,
  CartItem,
  DealerApprovalStatus,
  GeoLocation,
  Order,
  OrderStatus,
  Product,
  ServiceBooking,
  ServiceStatus,
  ServiceType,
  UserAccount,
  UserRole,
} from '../types';

const STORAGE_KEY = 'aquapure_app_state_v1';

const SEED_USERS: UserAccount[] = [
  {
    id: 'usr-cust-1',
    name: 'Ananya Rao',
    email: 'ananya.rao@example.com',
    phone: '+91 98450 21904',
    role: 'customer',
    city: 'Bengaluru',
    address: '42, 12th Main Road, Indiranagar, Bengaluru 560038',
    createdAt: '2026-10-12T09:30:00.000Z',
  },
  {
    id: 'usr-dlr-1',
    name: 'Vikram Deshmukh',
    email: 'dealer@kaverihydro.in',
    phone: '+91 98201 77412',
    role: 'dealer',
    businessName: 'Kaveri Hydro Systems',
    gstin: '29AABCK4192F1Z2',
    dealerStatus: 'approved',
    city: 'Bengaluru',
    address: 'Plot 14, Peenya Industrial Area Phase 2, Bengaluru 560058',
    createdAt: '2026-09-04T11:15:00.000Z',
  },
  {
    id: 'usr-dlr-2',
    name: 'Sandeep Reddy',
    email: 'sales@deccanwater.in',
    phone: '+91 99120 44810',
    role: 'dealer',
    businessName: 'Deccan Water Tech LLP',
    gstin: '36AABCD8921M1Z5',
    dealerStatus: 'pending',
    city: 'Hyderabad',
    address: '8-2-293, Jubilee Hills Road No. 36, Hyderabad 500033',
    createdAt: '2026-12-14T14:20:00.000Z',
  },
  {
    id: 'usr-dlr-3',
    name: 'Meenakshi Sundaram',
    email: 'orders@coastalpure.in',
    phone: '+91 94441 30218',
    role: 'dealer',
    businessName: 'Coastal Pure Enterprises',
    gstin: '33AABCC7201L1Z9',
    dealerStatus: 'pending',
    city: 'Chennai',
    address: '27, Guindy Industrial Estate, Chennai 600032',
    createdAt: '2026-12-15T16:45:00.000Z',
  },
  {
    id: 'usr-adm-1',
    name: 'Raghavendra Nair',
    email: 'admin@aquapure.in',
    phone: '+91 80 4120 8800',
    role: 'admin',
    city: 'Bengaluru',
    address: 'AquaPure Central Operations Hub, Bengaluru 560001',
    createdAt: '2026-01-01T08:00:00.000Z',
  },
];

const SEED_ORDERS: Order[] = [
  {
    id: 'AQP-ORD-1042',
    userId: 'usr-cust-1',
    userName: 'Ananya Rao',
    userEmail: 'ananya.rao@example.com',
    userPhone: '+91 98450 21904',
    orderType: 'retail',
    items: [
      {
        productId: 'pur-01',
        sku: 'AQP-RO-900',
        name: 'AquaPure Pro Max 9-Stage RO+UV+UF+Alkaline',
        category: 'Purifiers',
        image: INITIAL_PRODUCTS[0].image,
        unitPrice: 18490,
        quantity: 1,
      },
      {
        productId: 'spr-02',
        sku: 'AQP-SPR-TDS',
        name: 'AquaPure Digital TDS-3 & Temp Water Tester',
        category: 'Spares',
        image: INITIAL_PRODUCTS[45].image,
        unitPrice: 490,
        quantity: 1,
      },
    ],
    subtotal: 18980,
    gstAmount: 3416,
    shippingFee: 0,
    totalAmount: 22396,
    status: 'Delivered',
    paymentMethod: 'Razorpay Test (UPI)',
    paymentId: 'pay_test_P9xL2m8K4qW1',
    shippingAddress: '42, 12th Main Road, Indiranagar',
    city: 'Bengaluru',
    pincode: '560038',
    location: { lat: 12.9716, lng: 77.6412, label: 'Indiranagar, Bengaluru' },
    createdAt: '2026-11-28T10:15:00.000Z',
    updatedAt: '2026-12-01T15:40:00.000Z',
  },
  {
    id: 'AQP-ORD-1058',
    userId: 'usr-dlr-1',
    userName: 'Vikram Deshmukh',
    userEmail: 'dealer@kaverihydro.in',
    userPhone: '+91 98201 77412',
    orderType: 'wholesale',
    items: [
      {
        productId: 'pmp-01',
        sku: 'AQP-PMP-75G',
        name: 'AquaPure 75 GPD Domestic RO Booster Pump',
        category: 'Pumps',
        image: INITIAL_PRODUCTS[24].image,
        unitPrice: 1180,
        quantity: 15,
      },
      {
        productId: 'flt-01',
        sku: 'AQP-MEM-80G',
        name: 'AquaPure 80 GPD TFC Spiral RO Membrane',
        category: 'Filters',
        image: INITIAL_PRODUCTS[34].image,
        unitPrice: 690,
        quantity: 20,
      },
    ],
    subtotal: 31500,
    gstAmount: 5670,
    shippingFee: 0,
    totalAmount: 37170,
    status: 'Dispatched',
    paymentMethod: 'Razorpay Test (NetBanking)',
    paymentId: 'pay_test_B4vN9s7Q2jR8',
    shippingAddress: 'Plot 14, Peenya Industrial Area Phase 2',
    city: 'Bengaluru',
    pincode: '560058',
    location: { lat: 13.0285, lng: 77.5197, label: 'Peenya Industrial Area, Bengaluru' },
    createdAt: '2026-12-13T09:05:00.000Z',
    updatedAt: '2026-12-15T11:20:00.000Z',
  },
];

const SEED_SERVICES: ServiceBooking[] = [
  {
    id: 'SRV-4081',
    userId: 'usr-cust-1',
    customerName: 'Ananya Rao',
    customerPhone: '+91 98450 21904',
    customerEmail: 'ananya.rao@example.com',
    purifierModel: 'AquaPure Pro Max 9-Stage RO+UV+UF+Alkaline',
    serviceType: 'Filter & Membrane Replacement',
    preferredDate: '2026-12-19',
    preferredSlot: '10:00 AM – 12:00 PM',
    address: '42, 12th Main Road, Indiranagar',
    city: 'Bengaluru',
    location: { lat: 12.9716, lng: 77.6412, label: 'Indiranagar, Bengaluru' },
    notes: 'Inlet TDS spiked to 780 ppm after borewell maintenance; please inspect sediment spun and membrane.',
    status: 'Technician Assigned',
    assignedTechnician: 'Karthik M. (Senior RO Tech)',
    estimatedFee: 1490,
    createdAt: '2026-12-15T08:45:00.000Z',
  },
  {
    id: 'SRV-4092',
    userId: 'usr-cust-ext',
    customerName: 'Siddharth Menon',
    customerPhone: '+91 97401 55210',
    customerEmail: 'siddharth.m@example.com',
    purifierModel: 'AquaPure Undersink Zero-Footprint 750G RO',
    serviceType: 'New Purifier Installation',
    preferredDate: '2026-12-18',
    preferredSlot: '02:00 PM – 04:00 PM',
    address: '19, Koramangala 4th Block',
    city: 'Bengaluru',
    location: { lat: 12.9352, lng: 77.6245, label: 'Koramangala, Bengaluru' },
    notes: 'Granite countertop requires 12mm faucet core drilling.',
    status: 'Requested',
    estimatedFee: 499,
    createdAt: '2026-12-16T10:10:00.000Z',
  },
];

const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'ntf-1',
    targetRole: 'customer',
    targetUserId: 'usr-cust-1',
    title: 'Technician Assigned — SRV-4081',
    body: 'Karthik M. is scheduled for Dec 19 (10:00 AM – 12:00 PM) for Filter & Membrane Replacement.',
    channel: 'FCM Push',
    timestamp: '2026-12-15T12:15:00.000Z',
    read: false,
  },
  {
    id: 'ntf-2',
    targetRole: 'dealer',
    targetUserId: 'usr-dlr-1',
    title: 'Wholesale Dispatch Confirmed — AQP-ORD-1058',
    body: '35 units (Booster Pumps + Membranes) dispatched from Bengaluru Hub via BlueDart Surface.',
    channel: 'EmailJS',
    timestamp: '2026-12-15T11:25:00.000Z',
    read: false,
  },
  {
    id: 'ntf-3',
    targetRole: 'admin',
    title: '2 Dealer KYC Applications Pending',
    body: 'Deccan Water Tech LLP and Coastal Pure Enterprises are awaiting GSTIN approval.',
    channel: 'FCM Push',
    timestamp: '2026-12-15T16:50:00.000Z',
    read: false,
  },
];

interface PersistedState {
  products: Product[];
  users: UserAccount[];
  currentUserId: string;
  cart: CartItem[];
  orders: Order[];
  services: ServiceBooking[];
  notifications: AppNotification[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.products && parsed.products.length >= 50 && parsed.users && parsed.currentUserId) {
        return {
          products: parsed.products,
          users: parsed.users,
          currentUserId: parsed.currentUserId,
          cart: parsed.cart ?? [],
          orders: parsed.orders ?? SEED_ORDERS,
          services: parsed.services ?? SEED_SERVICES,
          notifications: parsed.notifications ?? SEED_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    products: INITIAL_PRODUCTS,
    users: SEED_USERS,
    currentUserId: SEED_USERS[0].id,
    cart: [],
    orders: SEED_ORDERS,
    services: SEED_SERVICES,
    notifications: SEED_NOTIFICATIONS,
  };
}

interface PlaceOrderInput {
  shippingAddress: string;
  city: string;
  pincode: string;
  phone: string;
  location: GeoLocation;
  paymentMethod: Order['paymentMethod'];
  paymentId: string;
}

interface CreateServiceInput {
  purifierModel: string;
  serviceType: ServiceType;
  preferredDate: string;
  preferredSlot: string;
  address: string;
  city: string;
  phone: string;
  location: GeoLocation;
  notes: string;
  estimatedFee: number;
}

interface RegisterAccountInput {
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'dealer';
  city: string;
  address: string;
  businessName?: string;
  gstin?: string;
}

interface StoreContextValue {
  products: Product[];
  users: UserAccount[];
  currentUser: UserAccount;
  isApprovedDealer: boolean;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  orders: Order[];
  services: ServiceBooking[];
  notifications: AppNotification[];
  unreadNotificationCount: number;
  activeToast: AppNotification | null;
  dismissToast: () => void;
  pushPermission: NotificationPermission | 'unsupported';
  requestBrowserPushPermission: () => Promise<void>;
  switchAccount: (userId: string) => void;
  registerAccount: (input: RegisterAccountInput) => UserAccount;
  updateCurrentUserProfile: (patch: Partial<Pick<UserAccount, 'name' | 'phone' | 'city' | 'address' | 'businessName' | 'gstin'>>) => void;
  getEffectivePrice: (product: Product) => number;
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => Order;
  createServiceBooking: (input: CreateServiceInput) => ServiceBooking;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateDealerStatus: (dealerUserId: string, status: DealerApprovalStatus) => void;
  updateServiceBooking: (bookingId: string, status: ServiceStatus, assignedTechnician?: string) => void;
  restockProduct: (productId: string, addQty: number) => void;
  markNotificationsRead: () => void;
  sendCustomPushBroadcast: (title: string, body: string, targetRole: UserRole | 'all') => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return window.Notification.permission;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? state.users[0],
    [state.users, state.currentUserId]
  );

  const isApprovedDealer =
    currentUser.role === 'dealer' && currentUser.dealerStatus === 'approved';

  const getEffectivePrice = useCallback(
    (product: Product) => (isApprovedDealer ? product.dealerPrice : product.customerPrice),
    [isApprovedDealer]
  );

  const emitNotification = useCallback(
    (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
      const fullNotif: AppNotification = {
        ...notif,
        id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setState((prev) => ({
        ...prev,
        notifications: [fullNotif, ...prev.notifications].slice(0, 60),
      }));
      setActiveToast(fullNotif);

      if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
        try {
          new window.Notification(fullNotif.title, {
            body: fullNotif.body,
            icon: '/pwa-192x192.png',
          });
        } catch {
          // ignore mobile browser Notification constructor limitations
        }
      }
      return fullNotif;
    },
    []
  );

  useEffect(() => {
    if (!activeToast) return;
    const t = setTimeout(() => setActiveToast(null), 4800);
    return () => clearTimeout(t);
  }, [activeToast]);

  const dismissToast = useCallback(() => setActiveToast(null), []);

  const requestBrowserPushPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const result = await window.Notification.requestPermission();
    setPushPermission(result);
    if (result === 'granted') {
      emitNotification({
        targetRole: 'all',
        title: 'Push Alerts Enabled',
        body: 'You will now receive instant updates for orders, dealer approvals, and technician visits.',
        channel: 'FCM Push',
      });
    }
  }, [emitNotification]);

  const switchAccount = useCallback((userId: string) => {
    setState((prev) => {
      const target = prev.users.find((u) => u.id === userId);
      if (!target) return prev;
      return {
        ...prev,
        currentUserId: userId,
        cart: [],
      };
    });
  }, []);

  const registerAccount = useCallback(
    (input: RegisterAccountInput): UserAccount => {
      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        role: input.role,
        city: input.city.trim(),
        address: input.address.trim(),
        businessName: input.role === 'dealer' ? input.businessName?.trim() : undefined,
        gstin: input.role === 'dealer' ? input.gstin?.trim().toUpperCase() : undefined,
        dealerStatus: input.role === 'dealer' ? 'pending' : undefined,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUserId: newUser.id,
        cart: [],
      }));
      if (input.role === 'dealer') {
        emitNotification({
          targetRole: 'admin',
          title: `New Dealer Application: ${newUser.businessName || newUser.name}`,
          body: `GSTIN ${newUser.gstin || 'Submitted'} from ${newUser.city} is awaiting Admin approval.`,
          channel: 'EmailJS',
        });
      } else {
        emitNotification({
          targetRole: 'customer',
          targetUserId: newUser.id,
          title: `Welcome to AquaPure, ${newUser.name}`,
          body: 'Your customer account is active. Explore 54 purifiers, spares & technician services.',
          channel: 'FCM Push',
        });
      }
      return newUser;
    },
    [emitNotification]
  );

  const updateCurrentUserProfile = useCallback(
    (patch: Partial<Pick<UserAccount, 'name' | 'phone' | 'city' | 'address' | 'businessName' | 'gstin'>>) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...patch } : u)),
      }));
    },
    []
  );

  const addToCart = useCallback((productId: string, quantity = 1) => {
    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((c) =>
            c.productId === productId ? { ...c, quantity: c.quantity + quantity } : c
          ),
        };
      }
      return {
        ...prev,
        cart: [...prev.cart, { productId, quantity }],
      };
    });
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    setState((prev) => {
      if (quantity <= 0) {
        return { ...prev, cart: prev.cart.filter((c) => c.productId !== productId) };
      }
      return {
        ...prev,
        cart: prev.cart.map((c) => (c.productId === productId ? { ...c, quantity } : c)),
      };
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotal = useMemo(
    () =>
      state.cart.reduce((sum, item) => {
        const p = state.products.find((prod) => prod.id === item.productId);
        if (!p) return sum;
        return sum + getEffectivePrice(p) * item.quantity;
      }, 0),
    [state.cart, state.products, getEffectivePrice]
  );

  const placeOrder = useCallback(
    (input: PlaceOrderInput): Order => {
      const items = state.cart
        .map((c) => {
          const prod = state.products.find((p) => p.id === c.productId);
          if (!prod) return null;
          return {
            productId: prod.id,
            sku: prod.sku,
            name: prod.name,
            category: prod.category,
            image: prod.image,
            unitPrice: getEffectivePrice(prod),
            quantity: c.quantity,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
      const gstAmount = Math.round(subtotal * 0.18);
      const shippingFee = isApprovedDealer || subtotal >= 4999 ? 0 : 199;
      const totalAmount = subtotal + gstAmount + shippingFee;
      const now = new Date().toISOString();
      const orderId = `AQP-ORD-${Math.floor(1060 + Math.random() * 8900)}`;

      const newOrder: Order = {
        id: orderId,
        userId: currentUser.id,
        userName: currentUser.businessName || currentUser.name,
        userEmail: currentUser.email,
        userPhone: input.phone || currentUser.phone,
        orderType: isApprovedDealer ? 'wholesale' : 'retail',
        items,
        subtotal,
        gstAmount,
        shippingFee,
        totalAmount,
        status: 'Placed',
        paymentMethod: input.paymentMethod,
        paymentId: input.paymentId,
        shippingAddress: input.shippingAddress,
        city: input.city,
        pincode: input.pincode,
        location: input.location,
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        cart: [],
        products: prev.products.map((p) => {
          const bought = items.find((i) => i.productId === p.id);
          if (!bought) return p;
          return { ...p, stock: Math.max(0, p.stock - bought.quantity) };
        }),
      }));

      emitNotification({
        targetRole: currentUser.role,
        targetUserId: currentUser.id,
        title: `Order Confirmed — ${orderId}`,
        body: `₹${totalAmount.toLocaleString('en-IN')} paid via ${input.paymentMethod}. Confirmation dispatched via EmailJS & TextBee SMS.`,
        channel: 'TextBee SMS',
      });

      return newOrder;
    },
    [state.cart, state.products, getEffectivePrice, isApprovedDealer, currentUser, emitNotification]
  );

  const createServiceBooking = useCallback(
    (input: CreateServiceInput): ServiceBooking => {
      const booking: ServiceBooking = {
        id: `SRV-${Math.floor(4100 + Math.random() * 5800)}`,
        userId: currentUser.id,
        customerName: currentUser.name,
        customerPhone: input.phone || currentUser.phone,
        customerEmail: currentUser.email,
        purifierModel: input.purifierModel,
        serviceType: input.serviceType,
        preferredDate: input.preferredDate,
        preferredSlot: input.preferredSlot,
        address: input.address,
        city: input.city,
        location: input.location,
        notes: input.notes,
        status: 'Requested',
        estimatedFee: input.estimatedFee,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        services: [booking, ...prev.services],
      }));

      emitNotification({
        targetRole: 'customer',
        targetUserId: currentUser.id,
        title: `Service Ticket Raised — ${booking.id}`,
        body: `${booking.serviceType} scheduled for ${booking.preferredDate} (${booking.preferredSlot}).`,
        channel: 'FCM Push',
      });

      return booking;
    },
    [currentUser, emitNotification]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      let targetOrder: Order | undefined;
      setState((prev) => {
        const nextOrders = prev.orders.map((o) => {
          if (o.id === orderId) {
            targetOrder = { ...o, status, updatedAt: new Date().toISOString() };
            return targetOrder;
          }
          return o;
        });
        return { ...prev, orders: nextOrders };
      });
      if (targetOrder) {
        emitNotification({
          targetRole: targetOrder.orderType === 'wholesale' ? 'dealer' : 'customer',
          targetUserId: targetOrder.userId,
          title: `Order ${orderId} — ${status}`,
          body: `Your ${targetOrder.orderType} order status is now ${status}.`,
          channel: 'FCM Push',
        });
      }
    },
    [emitNotification]
  );

  const updateDealerStatus = useCallback(
    (dealerUserId: string, dealerStatus: DealerApprovalStatus) => {
      let targetDealer: UserAccount | undefined;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => {
          if (u.id === dealerUserId) {
            targetDealer = { ...u, dealerStatus };
            return targetDealer;
          }
          return u;
        }),
      }));
      if (targetDealer) {
        emitNotification({
          targetRole: 'dealer',
          targetUserId: dealerUserId,
          title:
            dealerStatus === 'approved'
              ? `Dealer Account Approved — ${targetDealer.businessName}`
              : `Dealer Application ${dealerStatus.toUpperCase()}`,
          body:
            dealerStatus === 'approved'
              ? 'Wholesale pricing tiers and bulk MOQ ordering are now unlocked across all 54 SKUs.'
              : 'Your dealer verification requires updated GST documentation. Contact AquaPure Partner Desk.',
          channel: 'EmailJS',
        });
      }
    },
    [emitNotification]
  );

  const updateServiceBooking = useCallback(
    (bookingId: string, status: ServiceStatus, assignedTechnician?: string) => {
      let updatedBooking: ServiceBooking | undefined;
      setState((prev) => ({
        ...prev,
        services: prev.services.map((s) => {
          if (s.id === bookingId) {
            updatedBooking = {
              ...s,
              status,
              assignedTechnician: assignedTechnician ?? s.assignedTechnician,
            };
            return updatedBooking;
          }
          return s;
        }),
      }));
      if (updatedBooking) {
        emitNotification({
          targetRole: 'customer',
          targetUserId: updatedBooking.userId,
          title: `Service ${bookingId} — ${status}`,
          body: updatedBooking.assignedTechnician
            ? `Assigned to ${updatedBooking.assignedTechnician} for ${updatedBooking.preferredDate}.`
            : `Service ticket status updated to ${status}.`,
          channel: 'TextBee SMS',
        });
      }
    },
    [emitNotification]
  );

  const restockProduct = useCallback((productId: string, addQty: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + addQty) } : p
      ),
    }));
  }, []);

  const visibleNotifications = useMemo(() => {
    if (currentUser.role === 'admin') return state.notifications;
    return state.notifications.filter(
      (n) =>
        n.targetRole === 'all' ||
        n.targetUserId === currentUser.id ||
        (n.targetRole === currentUser.role && !n.targetUserId)
    );
  }, [state.notifications, currentUser]);

  const unreadNotificationCount = useMemo(
    () => visibleNotifications.filter((n) => !n.read).length,
    [visibleNotifications]
  );

  const markNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const sendCustomPushBroadcast = useCallback(
    (title: string, body: string, targetRole: UserRole | 'all') => {
      emitNotification({
        targetRole,
        title,
        body,
        channel: 'FCM Push',
      });
    },
    [emitNotification]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      products: INITIAL_PRODUCTS,
      users: SEED_USERS,
      currentUserId: SEED_USERS[0].id,
      cart: [],
      orders: SEED_ORDERS,
      services: SEED_SERVICES,
      notifications: SEED_NOTIFICATIONS,
    });
  }, []);

  const value: StoreContextValue = {
    products: state.products,
    users: state.users,
    currentUser,
    isApprovedDealer,
    cart: state.cart,
    cartCount,
    cartSubtotal,
    orders: state.orders,
    services: state.services,
    notifications: visibleNotifications,
    unreadNotificationCount,
    activeToast,
    dismissToast,
    pushPermission,
    requestBrowserPushPermission,
    switchAccount,
    registerAccount,
    updateCurrentUserProfile,
    getEffectivePrice,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    createServiceBooking,
    updateOrderStatus,
    updateDealerStatus,
    updateServiceBooking,
    restockProduct,
    markNotificationsRead,
    sendCustomPushBroadcast,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
