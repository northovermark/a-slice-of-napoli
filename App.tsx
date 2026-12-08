import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { CATEGORIES, MENU_ITEMS, API_BASE_URL, TRUCK_PHONE_NUMBER, transformMenuSectionsToItems, extractCategoriesFromSections } from './constants';
import { MenuItem, CartItem, AppState, OrderStatus, PaymentStatus, Order, MealPeriod, MenuSchedule, Category } from './types';
import { useVoiceWidget } from './useVoiceWidget';

import { SplashScreen } from './components/SplashScreen';
import { ConsentGate } from './components/ConsentGate';
import { AppHeader } from './components/AppHeader';
import { BrowsingView } from './components/BrowsingView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { CheckoutPage } from './components/CheckoutPage';
import { CartBottomSheet } from './components/CartBottomSheet';
import { VoiceOverlay } from './components/VoiceOverlay';

// ── Constants ────────────────────────────────────────────
const STORAGE_KEY = 'pizza_truck_last_order';
const LAST_ORDER_ID_KEY = 'pizza_truck_last_order_id';
const LAST_ORDER_STATUS_KEY = 'pizza_truck_last_order_status';
const LAST_PAYMENT_STATUS_KEY = 'pizza_truck_last_payment_status';
const LAST_ORDER_TIMESTAMP_KEY = 'pizza_truck_last_order_timestamp';

const generateIdempotencyKey = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let random = '';
  const array = new Uint8Array(12);
  window.crypto.getRandomValues(array);
  for (let i = 0; i < 12; i++) random += characters[array[i] % characters.length];
  return `IDEM-${timestamp}-${random}`;
};

// ── App ──────────────────────────────────────────────────
const App: React.FC = () => {
  // Navigation
  const [appState, setAppState] = useState<AppState>(AppState.BROWSING);
  const [hasStarted, setHasStarted] = useState(false);
  const [consentGiven, setConsentGiven] = useState<boolean>(
    () => sessionStorage.getItem('napoli_consent') === 'true'
  );

  // Menu
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [menuCategories, setMenuCategories] = useState<Category[]>(CATEGORIES);
  const [menuSchedule, setMenuSchedule] = useState<MenuSchedule | null>(null);
  const [isSyncingMenu, setIsSyncingMenu] = useState(true);
  const [showMealPeriodBanner, setShowMealPeriodBanner] = useState(false);
  const prevMealPeriodRef = useRef<MealPeriod | null>(null);

  // Browsing
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartBottomSheetOpen, setIsCartBottomSheetOpen] = useState(false);

  // Cart
  const [cart, setCart] = useState<CartItem[]>([]);

  // Customer form
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Voice
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [isAssistantConnecting, setIsAssistantConnecting] = useState(false);
  const [isMuted] = useState(false);
  const { startConversation, stopConversation } = useVoiceWidget({
    onSessionEnd: () => { setAppState(AppState.BROWSING); setVoiceTranscript(''); },
  });

  // Order lifecycle
  const [lastOrder, setLastOrder] = useState<CartItem[] | null>(null);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const lastOrderIdRef = useRef<string | null>(null);
  const [lastOrderTimestamp, setLastOrderTimestamp] = useState<string | null>(null);
  const [orderStatus, setOrderStatus] = useState<OrderStatus>(OrderStatus.CREATED);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(PaymentStatus.PAYMENT_PENDING);
  const [orderDetails, setOrderDetails] = useState<Order | null>(null);
  const [orderComplete, setOrderComplete] = useState(false);
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
  const [pendingPaymentOrderId, setPendingPaymentOrderId] = useState<string | null>(null);
  const [pendingPaymentAmount, setPendingPaymentAmount] = useState<number | null>(null);

  // UI feedback
  const [isSending, setIsSending] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [lastSync, setLastSync] = useState<string>(new Date().toLocaleTimeString());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isRefreshingRef = useRef(false);

  // ── Helpers ────────────────────────────────────────────
  const getApiUrl = (path: string) => {
    const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
    const clean = path.startsWith('/') ? path : `/${path}`;
    return `${base}${clean}`;
  };

  const mapOrderStatus = (s: string): OrderStatus => {
    switch (s.toLowerCase().trim()) {
      case 'created': case 'pending': case 'order_pending': return OrderStatus.CREATED;
      case 'confirmed': case 'order_confirmed': case 'received': case 'preparing': case 'in_progress': return OrderStatus.PREPARING;
      case 'ready_for_pickup': case 'ready': case 'out_for_delivery': return OrderStatus.READY_FOR_PICKUP;
      case 'fulfilled': case 'completed': case 'delivered': return OrderStatus.FULFILLED;
      case 'cancelled': case 'refunded': return OrderStatus.CANCELLED;
      default: console.warn(`Unknown order status: ${s}`); return OrderStatus.CREATED;
    }
  };

  const mapPaymentStatus = (s: string): PaymentStatus => {
    switch (s.toLowerCase().trim()) {
      case 'payment_confirmed': case 'paid': case 'confirmed': case 'succeeded': return PaymentStatus.PAYMENT_CONFIRMED;
      case 'refunded': case 'refund_pending': return PaymentStatus.REFUNDED;
      default: return PaymentStatus.PAYMENT_PENDING;
    }
  };

  // ── API calls ──────────────────────────────────────────
  const refreshStatus = useCallback(async (oid?: string) => {
    const targetId = oid || lastOrderIdRef.current;
    if (!targetId || isRefreshingRef.current) return;
    isRefreshingRef.current = true;
    setIsRefreshing(true);
    setConnectionError(false);
    const url = `${getApiUrl('/api/orders/status')}?order_id=${encodeURIComponent(targetId)}`;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(url, { mode: 'cors', signal: controller.signal, headers: { Accept: 'application/json' } });
      clearTimeout(timeoutId);
      const contentType = response.headers.get('content-type');
      const text = await response.text();
      if (response.ok && contentType?.includes('application/json')) {
        const data = JSON.parse(text);
        if (data.order || data) setOrderDetails(data.order || data);
        const bOrderStatus = data.order?.status || data.status || data.order?.orderStatus || data.orderStatus;
        const bPaymentStatus = data.order?.paymentStatus || data.paymentStatus;
        if (bOrderStatus) {
          const ns = mapOrderStatus(bOrderStatus);
          setOrderStatus(prev => { if (prev !== ns) { localStorage.setItem(LAST_ORDER_STATUS_KEY, ns); return ns; } return prev; });
        }
        if (bPaymentStatus) {
          let np = mapPaymentStatus(bPaymentStatus);
          const no = bOrderStatus ? mapOrderStatus(bOrderStatus) : null;
          if (np === PaymentStatus.PAYMENT_PENDING && (no === OrderStatus.FULFILLED || no === OrderStatus.READY_FOR_PICKUP)) {
            np = PaymentStatus.PAYMENT_CONFIRMED;
          }
          setPaymentStatus(prev => { if (prev !== np) { localStorage.setItem(LAST_PAYMENT_STATUS_KEY, np); return np; } return prev; });
        } else if (data.order?.paid || data.paid) {
          const inferred = (data.order?.paid || data.paid) ? PaymentStatus.PAYMENT_CONFIRMED : PaymentStatus.PAYMENT_PENDING;
          setPaymentStatus(prev => { if (prev !== inferred) { localStorage.setItem(LAST_PAYMENT_STATUS_KEY, inferred); return inferred; } return prev; });
        }
      }
    } catch (err) {
      console.error('Fetch failed:', err);
    } finally {
      isRefreshingRef.current = false;
      setIsRefreshing(false);
      setLastSync(new Date().toLocaleTimeString());
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchBootstrap = async () => {
    setIsSyncingMenu(true);
    try {
      const res = await fetch(getApiUrl('/api/bootstrap'), { mode: 'cors', headers: { Accept: 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        const bd = data.data ?? data;
        if (bd.schedule) setMenuSchedule(bd.schedule as MenuSchedule);
      }
    } catch { /* non-critical */ } finally {
      setIsSyncingMenu(false);
      setLastSync(new Date().toLocaleTimeString());
    }
  };

  const fetchMenuFromApi = async () => {
    try {
      const res = await fetch(getApiUrl('/api/voice-agent/menu'), { mode: 'cors', headers: { Accept: 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        const sections = data.sections || data.data?.sections;
        if (sections && Object.keys(sections).length > 0) {
          setMenuItems(transformMenuSectionsToItems(sections));
          setMenuCategories(extractCategoriesFromSections(sections));
          setActiveCategory('all');
          return;
        }
      }
    } catch { /* non-critical */ }
    setMenuItems(MENU_ITEMS);
    setMenuCategories(CATEGORIES);
  };

  // ── Effects ────────────────────────────────────────────
  useEffect(() => { fetchBootstrap(); fetchMenuFromApi(); }, []);

  useEffect(() => {
    const id = setInterval(fetchBootstrap, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const items = localStorage.getItem(STORAGE_KEY);
    const id = localStorage.getItem(LAST_ORDER_ID_KEY);
    const status = localStorage.getItem(LAST_ORDER_STATUS_KEY) as OrderStatus;
    const payment = localStorage.getItem(LAST_PAYMENT_STATUS_KEY) as PaymentStatus;
    const ts = localStorage.getItem(LAST_ORDER_TIMESTAMP_KEY);
    if (items) { try { setLastOrder(JSON.parse(items)); } catch { /* ignore */ } }
    if (id) { setLastOrderId(id); lastOrderIdRef.current = id; }
    if (status) setOrderStatus(status);
    if (payment) setPaymentStatus(payment);
    if (ts) setLastOrderTimestamp(ts);
  }, []);

  useEffect(() => {
    if (!lastOrderId || appState !== AppState.TRACKING) return;
    lastOrderIdRef.current = lastOrderId;
    refreshStatus();
    const interval = setInterval(() => refreshStatus(), 15000);
    return () => clearInterval(interval);
  }, [lastOrderId, appState, refreshStatus]);

  useEffect(() => {
    const current = menuSchedule?.activeMealPeriod ?? null;
    if (prevMealPeriodRef.current !== null && prevMealPeriodRef.current !== current) {
      setShowMealPeriodBanner(true);
      fetchMenuFromApi();
    }
    prevMealPeriodRef.current = current;
  }, [menuSchedule?.activeMealPeriod]);

  // ── Derived state ──────────────────────────────────────
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const isStoreClosed = menuSchedule?.status === 'closed';

  const filteredItems = useMemo(() => {
    let items = menuItems;
    if (activeCategory !== 'all') items = items.filter(i => i.category === activeCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(i => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
    }
    const period = menuSchedule?.activeMealPeriod;
    if (period) items = items.filter(i => !i.mealPeriod || i.mealPeriod === period);
    return items;
  }, [activeCategory, menuItems, searchQuery, menuSchedule?.activeMealPeriod]);

  // ── Cart actions ───────────────────────────────────────
  const addToCart = (item: MenuItem) => {
    if (!item.available) return;
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.id !== id));

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id !== id) return item;
      return { ...item, quantity: Math.max(0, item.quantity + delta) };
    }).filter(item => item.quantity > 0));
  };

  const reorderLast = () => {
    if (!lastOrder) return;
    setCart([...lastOrder]);
    setOrderComplete(false);
    setAppState(AppState.CHECKOUT);
    setHasStarted(true);
  };

  // ── Order actions ──────────────────────────────────────
  const handleSubmitOrder = async () => {
    setIsSending(true);
    setSubmissionError(null);
    setConnectionError(false);
    const idempotencyKey = generateIdempotencyKey();
    const orderData = {
      timestamp: new Date().toISOString(),
      idempotency_key: idempotencyKey,
      items: cart.map(i => ({ id: i.id, name: i.name, qty: i.quantity, price: i.price })),
      total: parseFloat(cartTotal.toFixed(2)),
      specialInstructions: specialInstructions.trim(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      ...(customerEmail.trim() && { customerEmail: customerEmail.trim() }),
      payment_details: { method: 'DIRECT_SUBMISSION', status: 'PENDING' },
      source: 'voice_assistant_app',
    };
    try {
      const res = await fetch(getApiUrl('/api/orders/create'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        mode: 'cors',
        body: JSON.stringify(orderData),
      });
      const text = await res.text();
      let backendOrderId = idempotencyKey;
      if (res.ok) {
        try {
          const rd = JSON.parse(text);
          backendOrderId = rd.order?.orderId || rd.order_id || rd.id || idempotencyKey;
          setOrderDetails(rd.order || rd);
        } catch { /* use idempotency key */ }
      } else {
        let msg = `Order submission failed (${res.status})`;
        try { msg = JSON.parse(text).message || JSON.parse(text).error || msg; } catch { /* ignore */ }
        setSubmissionError(msg);
        setIsSending(false);
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      localStorage.setItem(LAST_ORDER_ID_KEY, backendOrderId);
      localStorage.setItem(LAST_ORDER_STATUS_KEY, OrderStatus.CREATED);
      localStorage.setItem(LAST_PAYMENT_STATUS_KEY, PaymentStatus.PAYMENT_PENDING);
      localStorage.setItem(LAST_ORDER_TIMESTAMP_KEY, orderData.timestamp);
      setLastOrder(cart);
      setLastOrderId(backendOrderId);
      lastOrderIdRef.current = backendOrderId;
      setLastOrderTimestamp(orderData.timestamp);
      setOrderStatus(OrderStatus.CREATED);
      setPaymentStatus(PaymentStatus.PAYMENT_PENDING);
      setCart([]);
      setSpecialInstructions('');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setOrderComplete(true);
    } catch (error: any) {
      setSubmissionError(error.message || 'Failed to submit order. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleProceedToPayment = async () => {
    setIsSending(true);
    setSubmissionError(null);
    try {
      if (!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY) {
        throw new Error('Stripe is not configured. Set VITE_STRIPE_PUBLISHABLE_KEY in .env.local.');
      }

      let orderId = pendingPaymentOrderId;
      let orderAmount = pendingPaymentAmount;

      if (!orderId || orderAmount === null) {
        const timestamp = new Date().toISOString();
        const orderRes = await fetch(getApiUrl('/api/orders/create'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            items: cart.map(i => ({ id: i.id, name: i.name, qty: i.quantity, price: i.price })),
            total: parseFloat(cartTotal.toFixed(2)),
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            ...(customerEmail.trim() && { customerEmail: customerEmail.trim() }),
            specialInstructions: specialInstructions.trim(),
            source: 'api',
            timestamp,
          }),
        });
        const orderData = await orderRes.json().catch(() => null);
        if (!orderRes.ok) {
          throw new Error(orderData?.error || `Order creation failed (${orderRes.status})`);
        }

        orderId = orderData?.order?.orderId;
        orderAmount = Number(orderData?.order?.totalAmount);
        if (!orderId || !Number.isFinite(orderAmount) || orderAmount <= 0) {
          throw new Error('The orders API returned an invalid order or total.');
        }

        setPendingPaymentOrderId(orderId);
        setPendingPaymentAmount(orderAmount);
        setOrderDetails(orderData.order);
      }

      const res = await fetch(getApiUrl('/api/stripe/create-payment-intent'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          amount: Math.round(orderAmount * 100),
          currency: 'AUD',
          orderId,
          customerName: customerName.trim(),
          ...(customerEmail.trim() && { customerEmail: customerEmail.trim() }),
        }),
      });
      const paymentData = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(paymentData?.error || `Failed to create payment (${res.status})`);
      }
      if (!paymentData?.clientSecret) {
        throw new Error('The payment API did not return a Stripe client secret.');
      }
      setStripeClientSecret(paymentData.clientSecret);
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : 'Failed to proceed to payment');
    } finally {
      setIsSending(false);
    }
  };

  const handleStripePaymentComplete = async (paymentIntentId: string) => {
    const orderId = pendingPaymentOrderId;
    if (!orderId) {
      throw new Error('The order reference is missing. Please restart checkout.');
    }

    try {
      const res = await fetch(getApiUrl('/api/stripe/confirm-payment'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          paymentIntentId,
          orderId,
          customerName: customerName.trim(),
          ...(customerEmail.trim() && { customerEmail: customerEmail.trim() }),
        }),
      });
      const confirmation = await res.json().catch(() => null);
      if (!res.ok || !confirmation?.success) {
        console.warn('Stripe payment succeeded but backend confirmation failed:', confirmation?.error);
        setConnectionError(true);
      }
    } catch (error) {
      console.warn('Stripe payment succeeded but backend confirmation failed:', error);
      setConnectionError(true);
    }

    const timestamp = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    localStorage.setItem(LAST_ORDER_ID_KEY, orderId);
    localStorage.setItem(LAST_ORDER_STATUS_KEY, OrderStatus.CREATED);
    localStorage.setItem(LAST_PAYMENT_STATUS_KEY, PaymentStatus.PAYMENT_CONFIRMED);
    localStorage.setItem(LAST_ORDER_TIMESTAMP_KEY, timestamp);
    setLastOrder(cart);
    setLastOrderId(orderId);
    lastOrderIdRef.current = orderId;
    setLastOrderTimestamp(timestamp);
    setOrderStatus(OrderStatus.CREATED);
    setPaymentStatus(PaymentStatus.PAYMENT_CONFIRMED);
    setOrderDetails(prev => prev ? {
      ...prev,
      paid: true,
      paymentId: paymentIntentId,
      paymentMethod: 'stripe',
      paymentStatus: PaymentStatus.PAYMENT_CONFIRMED,
    } : prev);
    setCart([]);
    setSpecialInstructions('');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setStripeClientSecret(null);
    setPendingPaymentOrderId(null);
    setPendingPaymentAmount(null);
    setSubmissionError(null);
    setOrderComplete(true);
    setAppState(AppState.TRACKING);
  };

  // ── Voice actions ──────────────────────────────────────
  const startAssistant = async () => {
    setIsAssistantConnecting(true);
    try {
      await startConversation();
      setAppState(AppState.VOICE_ORDERING);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAssistantConnecting(false);
    }
  };

  const stopAssistant = async () => {
    await stopConversation();
    setAppState(AppState.BROWSING);
    setVoiceTranscript('');
  };

  const openWhatsApp = () => {
    const text = encodeURIComponent("Hi A Slice Of Napoli! I'm ordering from the app and have a question.");
    window.open(`https://wa.me/${TRUCK_PHONE_NUMBER}?text=${text}`, '_blank');
  };

  // ── Splash & Consent gates ────────────────────────────
  if (!hasStarted) {
    return (
      <SplashScreen
        lastOrder={lastOrder}
        isSyncingMenu={isSyncingMenu}
        onStart={() => setHasStarted(true)}
        onReorder={reorderLast}
        onSync={fetchBootstrap}
      />
    );
  }

  if (!consentGiven) {
    return (
      <ConsentGate
        onAgree={() => { sessionStorage.setItem('napoli_consent', 'true'); setConsentGiven(true); }}
      />
    );
  }

  // ── Main layout ───────────────────────────────────────
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <AppHeader
        cartCount={cartCount}
        onCartClick={() => setAppState(AppState.CHECKOUT)}
        onLogoClick={() => { setAppState(AppState.BROWSING); setOrderComplete(false); }}
      />

      {appState === AppState.TRACKING && (
        <OrderTrackingView
          paymentStatus={paymentStatus}
          orderStatus={orderStatus}
          connectionError={connectionError}
          isRefreshing={isRefreshing}
          showSummary={showSummary}
          orderDetails={orderDetails}
          lastOrder={lastOrder}
          lastOrderId={lastOrderId}
          lastOrderTimestamp={lastOrderTimestamp}
          menuItems={menuItems}
          onBack={() => setAppState(AppState.BROWSING)}
          onRefresh={refreshStatus}
          onToggleSummary={() => setShowSummary(v => !v)}
          onReorder={reorderLast}
        />
      )}

      {appState === AppState.BROWSING && (
        <BrowsingView
          menuItems={menuItems}
          menuCategories={menuCategories}
          menuSchedule={menuSchedule}
          filteredItems={filteredItems}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          expandedCardId={expandedCardId}
          cart={cart}
          orderStatus={orderStatus}
          lastOrderId={lastOrderId}
          showMealPeriodBanner={showMealPeriodBanner}
          truckPhoneNumber={TRUCK_PHONE_NUMBER}
          onSelectCategory={setActiveCategory}
          onSearchChange={setSearchQuery}
          onSearchClear={() => setSearchQuery('')}
          onToggleCard={(id) => setExpandedCardId(expandedCardId === id ? null : id)}
          onAddToCart={addToCart}
          onUpdateQuantity={updateQuantity}
          onTrack={() => { setAppState(AppState.TRACKING); refreshStatus(); }}
          onDismissBanner={() => setShowMealPeriodBanner(false)}
          onWhatsApp={openWhatsApp}
        />
      )}

      {appState === AppState.VOICE_ORDERING && (
        <VoiceOverlay
          voiceTranscript={voiceTranscript}
          isMuted={isMuted}
          onStop={stopAssistant}
        />
      )}

      {appState === AppState.CHECKOUT && (
        <CheckoutPage
          cart={cart}
          cartTotal={cartTotal}
          customerName={customerName}
          customerPhone={customerPhone}
          customerEmail={customerEmail}
          specialInstructions={specialInstructions}
          setCustomerName={setCustomerName}
          setCustomerPhone={setCustomerPhone}
          setCustomerEmail={setCustomerEmail}
          setSpecialInstructions={setSpecialInstructions}
          isSending={isSending}
          isStoreClosed={isStoreClosed}
          submissionError={submissionError}
          stripeClientSecret={stripeClientSecret}
          paymentTotal={pendingPaymentAmount}
          onBack={() => setAppState(AppState.BROWSING)}
          onProceedToPayment={handleProceedToPayment}
          onPaymentComplete={handleStripePaymentComplete}
          onCancelPayment={() => setStripeClientSecret(null)}
        />
      )}

      {appState === AppState.BROWSING && (
        <CartBottomSheet
          isOpen={isCartBottomSheetOpen}
          cart={cart}
          cartTotal={cartTotal}
          cartCount={cartCount}
          isAssistantConnecting={isAssistantConnecting}
          onOpen={() => setIsCartBottomSheetOpen(true)}
          onClose={() => setIsCartBottomSheetOpen(false)}
          onCheckout={() => setAppState(AppState.CHECKOUT)}
          onVoiceStart={startAssistant}
        />
      )}
    </div>
  );
};

export default App;
