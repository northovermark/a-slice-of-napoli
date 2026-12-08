
import { Type } from '@google/genai';

export { Type };

export type MealPeriod = 'breakfast' | 'lunch' | 'dinner';

export interface MenuSchedule {
  status: 'open' | 'closed';
  activeMealPeriod: MealPeriod | null;
  timezone: string;
  label: string;
  message: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  available: boolean;
  mealPeriod?: MealPeriod;
  image?: string;
}

export interface Category {
  id: number;
  handle: string;
  name: string;
  description: string;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export enum AppState {
  BROWSING = 'BROWSING',
  VOICE_ORDERING = 'VOICE_ORDERING',
  CHECKOUT = 'CHECKOUT',
  PAYMENT = 'PAYMENT',
  CONFIRMATION = 'CONFIRMATION',
  TRACKING = 'TRACKING'
}

// Payment status types (separate from order lifecycle)
export enum PaymentStatus {
  PAYMENT_PENDING = 'payment_pending',
  PAYMENT_CONFIRMED = 'payment_confirmed',
  REFUNDED = 'refunded'
}

// Order lifecycle status types
export enum OrderStatus {
  CREATED = 'created',
  PREPARING = 'preparing',
  READY_FOR_PICKUP = 'ready_for_pickup',
  FULFILLED = 'fulfilled',
  CANCELLED = 'cancelled'
}

// Order interface matching the API response
export interface Order {
  order_id: string;
  orderId?: string;
  orderNumber?: string;
  status: OrderStatus | string;          // Order lifecycle status
  orderStatus?: OrderStatus | string;    // Alternative field name
  paymentStatus?: PaymentStatus | string; // Payment status (separate) - optional for backwards compatibility
  items: OrderItem[];
  totalAmount?: number;
  total?: number;
  created_at?: string;
  createdAt?: number;
  timestamp?: string;
  paidAt?: number;
  
  // Payment information
  paid?: boolean;
  paymentId?: string;
  paymentMethod?: string;
  refunded?: boolean;
  
  // Customer information
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  
  // Source tracking
  source?: string;
  
  // Comprehensive timestamp fields
  paymentPendingAt?: string;
  paymentConfirmedAt?: string;
  startedAt?: string;
  readyAt?: string;
  fulfilledAt?: string;
  cancelledAt?: string;
  refundedAt?: string;
  
  // Cancellation metadata
  cancellationReason?: string;
  cancelledBy?: string;
  
  // Refund metadata
  refundReason?: string;
  refundAmount?: number;
  
  // Operational metadata
  estimatedPrepMinutes?: number;
  actualPrepMinutes?: number;
  delayReported?: boolean;
  delayReason?: string;
  notes?: string;
  
  // Other existing fields
  specialInstructions?: string;
  payment_details?: {
    method?: string;
    status?: string;
  };
}

export interface OrderItem {
  menuItemName?: string;
  name?: string;
  item_name?: string;
  quantity?: number;
  qty?: number;
  price: number;
}
