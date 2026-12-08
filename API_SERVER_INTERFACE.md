# API Server Interface Specification

This document describes all interactions between the client and the API server for the "A Slice of Napoli" app.

---

## Base URL
- The API base URL is configured via `VITE_API_BASE_URL` (see constants.ts).
- Leave it empty during local development to use the Vite `/api` proxy, which forwards to `https://localhost:3002`.
- Set it to the deployed API origin when building for production.

---

## Endpoints

### 1. Create Order
- **Endpoint:** `/api/orders/create`
- **Method:** POST
- **Request Body:**
  - JSON object containing:
    - `items`: Array of menu items (with `id`, `name`, `qty`, `price`)
    - `total`: number
    - `specialInstructions`: string
    - `customerName`: string
    - `customerPhone`: string
    - `customerEmail`: string (optional)
    - `payment_details`: { method: string, status: string }
    - `source`: string
- **Response:**
  - JSON object containing:
    - `order`: Order object (see below)
    - `order_id` or `orderId`: string
    - Other metadata
- **Error Handling:**
  - If response is not OK, fallback to demo mode or show error.
  - Logs response status and text.

### 2. Get Order Status
- **Endpoint:** `/api/orders/status`
- **Method:** GET
- **Query Params:**
    - `order_id`: string
- **Response:**
  - JSON object containing:
    - `order`: Order object (see below)
    - `status`: string (order status)
    - `paymentStatus`: string (payment status)
    - `paid`: boolean (legacy)
- **Error Handling:**
  - If fetch fails, logs error and sets connection error state.
  - Handles HTML responses as errors.

### 3. Stripe Card Payment
- **Create intent:** `POST /api/stripe/create-payment-intent` with the server-calculated amount in cents, `currency: "AUD"`, and the created `orderId`.
- **Response:** `{ "clientSecret": "...", "paymentIntentId": "..." }`. Confirm the card payment in the frontend with Stripe Elements; this endpoint does not return a redirect URL.
- **Confirm payment:** `POST /api/stripe/confirm-payment` after Stripe reports a successful payment, with `paymentIntentId` and `orderId`.

---

## Order Object (TypeScript Interface)
```typescript
export interface Order {
  order_id: string;
  orderId?: string;
  status: OrderStatus | string;
  orderStatus?: OrderStatus | string;
  paymentStatus?: PaymentStatus | string;
  items: OrderItem[];
  total: number;
  totalAmount?: number;
  created_at?: string;
  createdAt?: number;
  timestamp?: string;
  paidAt?: number;
  paid?: boolean;
  paymentId?: string;
  paymentMethod?: string;
  refunded?: boolean;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  source?: string;
  paymentPendingAt?: string;
  paymentConfirmedAt?: string;
  startedAt?: string;
  readyAt?: string;
  fulfilledAt?: string;
  cancelledAt?: string;
  refundedAt?: string;
  cancellationReason?: string;
  cancelledBy?: string;
}
```

---

## Status Enums
```typescript
export enum PaymentStatus {
  CREATED = 'created',
  PENDING = 'pending',
  PAID = 'paid',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded'
}

export enum OrderStatus {
  CREATED = 'created',
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY_FOR_PICKUP = 'ready_for_pickup',
  FULFILLED = 'fulfilled',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded'
}
```

---

## Error Handling
- All fetches use CORS and timeout (8s for status fetch).
- Errors are logged and set in UI state.
- HTML responses are treated as errors.
- Fallback to demo mode if backend is unavailable.

---

## Notes
- All requests and responses are JSON.
- Order and payment statuses are mapped from backend strings to enums.
- Legacy fields (`paid`, etc.) are supported for backwards compatibility.

---

## Example Request/Response

### Create Order (POST)
```json
{
  "items": [
    { "id": 1, "name": "Margherita", "qty": 2, "price": 12.5 }
  ],
  "total": 25.0,
  "specialInstructions": "Extra cheese",
  "customerName": "John Doe",
  "customerPhone": "1234567890",
  "customerEmail": "john@example.com",
  "payment_details": { "method": "DIRECT_SUBMISSION", "status": "PENDING" },
  "source": "slice_of_napoli_app_v1"
}
```

### Get Order Status (GET)
```json
{
  "order": {
    "order_id": "abc123",
    "status": "preparing",
    "paymentStatus": "paid",
    "items": [ ... ],
    "total": 25.0,
    ...
  },
  "status": "preparing",
  "paymentStatus": "paid",
  "paid": true
}
```

---

## End of Specification
