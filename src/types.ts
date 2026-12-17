export type ProductCategory =
  | 'Purifiers'
  | 'Dispensers'
  | 'Pumps'
  | 'Filters'
  | 'Spares';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  shortSpec: string;
  description: string;
  image: string;
  mrp: number;
  customerPrice: number;
  dealerPrice: number;
  dealerMoq: number;
  stock: number;
  warranty: string;
  rating: number;
  isFeatured?: boolean;
  specs: {
    label: string;
    value: string;
  }[];
}

export type UserRole = 'customer' | 'dealer' | 'admin';

export type DealerApprovalStatus = 'approved' | 'pending' | 'rejected';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  city: string;
  address: string;
  // Dealer-specific fields
  businessName?: string;
  gstin?: string;
  dealerStatus?: DealerApprovalStatus;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  name: string;
  category: ProductCategory;
  image: string;
  unitPrice: number;
  quantity: number;
}

export interface GeoLocation {
  lat: number;
  lng: number;
  label: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  orderType: 'retail' | 'wholesale';
  items: OrderItemSnapshot[];
  subtotal: number;
  gstAmount: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: 'Razorpay Test (UPI)' | 'Razorpay Test (Card)' | 'Razorpay Test (NetBanking)' | 'Cash on Delivery';
  paymentId: string;
  shippingAddress: string;
  city: string;
  pincode: string;
  location: GeoLocation;
  createdAt: string;
  updatedAt: string;
}

export type ServiceType =
  | 'Filter & Membrane Replacement'
  | 'Annual AMC Preventive Check'
  | 'New Purifier Installation'
  | 'TDS Calibration & Leak Repair'
  | 'Commercial Plant Servicing';

export type ServiceStatus =
  | 'Requested'
  | 'Technician Assigned'
  | 'In Progress'
  | 'Completed';

export interface ServiceBooking {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  purifierModel: string;
  serviceType: ServiceType;
  preferredDate: string;
  preferredSlot: string;
  address: string;
  city: string;
  location: GeoLocation;
  notes: string;
  status: ServiceStatus;
  assignedTechnician?: string;
  estimatedFee: number;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  targetRole: UserRole | 'all';
  targetUserId?: string;
  title: string;
  body: string;
  channel: 'FCM Push' | 'EmailJS' | 'TextBee SMS';
  timestamp: string;
  read: boolean;
}
