import {
  ArrowLeft, RefreshCw, WifiOff, CheckCircle, X, Loader2,
  Clock, Activity, Thermometer, ChevronDown, ChevronUp,
  History, AlertTriangle,
} from 'lucide-react';
import { CartItem, Order, MenuItem, OrderStatus, PaymentStatus } from '../types';

interface Props {
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  connectionError: boolean;
  isRefreshing: boolean;
  showSummary: boolean;
  orderDetails: Order | null;
  lastOrder: CartItem[] | null;
  lastOrderId: string | null;
  lastOrderTimestamp: string | null;
  menuItems: MenuItem[];
  onBack: () => void;
  onRefresh: () => void;
  onToggleSummary: () => void;
  onReorder: () => void;
}

function formatDate(raw: string | number | undefined): string {
  if (!raw) return '';
  const date = new Date(raw as string);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export function OrderTrackingView({
  paymentStatus, orderStatus, connectionError, isRefreshing,
  showSummary, orderDetails, lastOrder, lastOrderId, lastOrderTimestamp,
  menuItems, onBack, onRefresh, onToggleSummary, onReorder,
}: Props) {
  const orderProgressWidth =
    orderStatus === OrderStatus.CREATED ? '10%' :
    orderStatus === OrderStatus.PREPARING ? '55%' :
    orderStatus === OrderStatus.READY_FOR_PICKUP ? '85%' :
    orderStatus === OrderStatus.FULFILLED ? '100%' :
    orderStatus === OrderStatus.CANCELLED ? '100%' : '10%';

  const paymentProgressWidth =
    paymentStatus === PaymentStatus.PAYMENT_CONFIRMED ? '100%' :
    paymentStatus === PaymentStatus.REFUNDED ? '100%' : '40%';

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-8 py-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold">Track Order</h2>
        </div>
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="p-3 bg-slate-900 border border-slate-800 rounded-2xl text-orange-500 hover:text-white transition-all disabled:opacity-50 flex items-center gap-2"
        >
          <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
          <span className="text-xs font-bold uppercase tracking-widest hidden sm:inline">Refresh</span>
        </button>
      </div>

      {connectionError ? (
        <div className="bg-red-950/20 rounded-3xl p-12 border border-red-500/20 text-center space-y-6 shadow-2xl">
          <WifiOff size={64} className="mx-auto text-red-500 animate-pulse" />
          <h3 className="text-2xl font-bold text-red-500">Connection Lost</h3>
          <p className="text-slate-400 leading-relaxed">We can't reach the pizza truck's server right now.</p>
          <button onClick={onRefresh} className="px-8 py-4 bg-red-600 rounded-2xl font-bold">Try Reconnecting</button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Payment status card */}
          <div className="bg-slate-900 rounded-[40px] p-8 border border-slate-800 text-center space-y-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-orange-500/10">
              <div className="h-full bg-orange-500 transition-all duration-1000" style={{ width: paymentProgressWidth }} />
            </div>
            <div className={`inline-flex items-center justify-center p-6 rounded-full ring-8 ${
              paymentStatus === PaymentStatus.REFUNDED
                ? 'bg-red-500/10 text-red-500 ring-red-500/5'
                : 'bg-green-500/10 text-green-500 ring-green-500/5'
            } ${paymentStatus === PaymentStatus.PAYMENT_CONFIRMED || paymentStatus === PaymentStatus.REFUNDED ? '' : 'animate-pulse'}`}>
              {paymentStatus === PaymentStatus.PAYMENT_CONFIRMED ? <CheckCircle size={48} /> :
               paymentStatus === PaymentStatus.REFUNDED ? <X size={48} /> :
               <Loader2 size={48} className="animate-spin" />}
            </div>
            <div className="space-y-2">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Payment Status</div>
              <h3 className={`text-4xl font-black uppercase tracking-tighter drop-shadow-lg ${paymentStatus === PaymentStatus.REFUNDED ? 'text-red-500' : 'text-green-500'}`}>
                {paymentStatus === PaymentStatus.PAYMENT_PENDING ? 'Payment Pending' :
                 paymentStatus === PaymentStatus.PAYMENT_CONFIRMED ? 'Payment Confirmed' :
                 paymentStatus === PaymentStatus.REFUNDED ? 'Refunded' : paymentStatus}
              </h3>
            </div>
          </div>

          {/* Order status card */}
          <div className="bg-slate-900 rounded-[40px] p-8 border border-slate-800 text-center space-y-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-orange-500/10">
              <div className="h-full bg-orange-500 transition-all duration-1000" style={{ width: orderProgressWidth }} />
            </div>
            <div className={`inline-flex items-center justify-center p-6 rounded-full ring-8 ${
              orderStatus === OrderStatus.CANCELLED
                ? 'bg-red-500/10 text-red-500 ring-red-500/5'
                : 'bg-orange-500/10 text-orange-500 ring-orange-500/5'
            } ${orderStatus === OrderStatus.FULFILLED || orderStatus === OrderStatus.CANCELLED ? '' : 'animate-pulse'}`}>
              {orderStatus === OrderStatus.CREATED ? <Clock size={48} /> :
               orderStatus === OrderStatus.PREPARING ? <Activity size={48} /> :
               orderStatus === OrderStatus.READY_FOR_PICKUP ? <Thermometer size={48} /> :
               orderStatus === OrderStatus.FULFILLED ? <CheckCircle size={48} /> :
               orderStatus === OrderStatus.CANCELLED ? <X size={48} /> :
               <Clock size={48} />}
            </div>
            <div className="space-y-2">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Order Status</div>
              <h3 className={`text-4xl font-black uppercase tracking-tighter drop-shadow-lg ${orderStatus === OrderStatus.CANCELLED ? 'text-red-500' : 'text-orange-500'}`}>
                {orderStatus === OrderStatus.CREATED ? 'Order Received' :
                 orderStatus === OrderStatus.PREPARING ? 'Preparing Your Order' :
                 orderStatus === OrderStatus.READY_FOR_PICKUP ? 'Ready for Pickup!' :
                 orderStatus === OrderStatus.FULFILLED ? 'Order Complete' :
                 orderStatus === OrderStatus.CANCELLED ? 'Order Cancelled' : orderStatus}
              </h3>
            </div>
          </div>

          {orderStatus === OrderStatus.FULFILLED && lastOrder && (
            <button
              onClick={onReorder}
              className="w-full py-5 bg-orange-600 hover:bg-orange-500 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-orange-900/30"
            >
              <History size={24} /> Order This Again
            </button>
          )}

          {/* Order summary accordion */}
          <div className="space-y-4">
            <button
              onClick={onToggleSummary}
              className="flex items-center justify-between w-full p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50 text-sm font-bold text-slate-400"
            >
              <span>Order Summary</span>
              {showSummary ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {showSummary && (orderDetails?.items || lastOrder) && (
              <div className="bg-slate-950/50 rounded-2xl p-6 text-left space-y-3 animate-in slide-in-from-top-2">
                {(orderDetails?.timestamp || orderDetails?.created_at || lastOrderTimestamp) && (
                  <div className="pb-3 mb-3 border-b border-slate-800">
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Order Placed</div>
                    <div className="text-slate-400 text-sm">
                      {formatDate(orderDetails?.timestamp || orderDetails?.created_at || lastOrderTimestamp!)}
                    </div>
                  </div>
                )}
                {(orderDetails?.items || lastOrder)?.map((item: any, idx: number) => {
                  let itemName = item.menuItemName || item.name || item.item_name;
                  if (!itemName && lastOrder && orderDetails?.items) {
                    const match = lastOrder.find((lo: any) =>
                      Math.abs(lo.price - item.price) < 0.01 &&
                      (lo.quantity === item.quantity || lo.quantity === item.qty)
                    );
                    if (match) itemName = match.name;
                  }
                  if (!itemName) {
                    const match = menuItems.find((mi) => Math.abs(mi.price - item.price) < 0.01);
                    if (match) itemName = match.name;
                  }
                  if (!itemName && lastOrder && orderDetails?.items && lastOrder.length === orderDetails.items.length) {
                    itemName = lastOrder[idx]?.name;
                  }
                  if (!itemName) itemName = 'Unknown Item';

                  return (
                    <div key={idx} className="flex justify-between items-center text-sm">
                      <span className="text-slate-300">
                        <span className="text-orange-500 font-bold">{item.quantity || item.qty}x</span> {itemName}
                      </span>
                      <span className="font-mono text-slate-500">
                        ${((item.price || 0) * (item.quantity || item.qty || 0)).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
                <div className="pt-3 border-t border-slate-800 flex justify-between font-black text-orange-500">
                  <span>Total Paid</span>
                  <span>
                    {(orderDetails?.totalAmount ?? orderDetails?.total) !== undefined
                      ? new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(
                          (() => { const v = orderDetails?.totalAmount ?? orderDetails?.total; return typeof v === 'number' ? v : parseFloat(String(v)) || 0; })()
                        )
                      : `$${(lastOrder?.reduce((acc: number, cur: any) => acc + cur.price * cur.quantity, 0) || 0).toFixed(2)}`
                    }
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Order details section */}
          <div className="pt-8 border-t border-slate-800/50 space-y-4">
            <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Order Details</div>
            <div className="space-y-3">
              <DetailCard label="Order ID">
                <div className="font-mono text-slate-300 text-sm break-all">{lastOrderId}</div>
              </DetailCard>

              {(orderDetails?.timestamp || orderDetails?.created_at || lastOrderTimestamp) && (
                <DetailCard label="Order Time">
                  <div className="text-slate-300 text-sm">
                    {formatDate(orderDetails?.timestamp || orderDetails?.created_at || lastOrderTimestamp!)}
                  </div>
                </DetailCard>
              )}

              {orderDetails && (
                <>
                  {(orderDetails.totalAmount ?? orderDetails.total) !== undefined && (
                    <DetailCard label="Total">
                      <div className="text-orange-500 text-lg font-bold">
                        {new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(
                          (() => { const v = orderDetails.totalAmount ?? orderDetails.total; return typeof v === 'number' ? v : parseFloat(String(v)) || 0; })()
                        )}
                      </div>
                    </DetailCard>
                  )}

                  {orderDetails.payment_details && (
                    <DetailCard label="Payment">
                      <div className="text-slate-300 text-sm">
                        {orderDetails.payment_details.method || 'N/A'} — {orderDetails.payment_details.status || 'PENDING'}
                      </div>
                    </DetailCard>
                  )}

                  {orderDetails.specialInstructions && (
                    <DetailCard label="Special Instructions">
                      <div className="text-slate-300 text-sm italic">{orderDetails.specialInstructions}</div>
                    </DetailCard>
                  )}

                  {(orderDetails.paymentPendingAt || orderDetails.paymentConfirmedAt || orderDetails.startedAt ||
                    orderDetails.readyAt || orderDetails.fulfilledAt) && (
                    <DetailCard label="Order Timeline">
                      <div className="space-y-2">
                        {[
                          ['Payment Pending', orderDetails.paymentPendingAt],
                          ['Payment Confirmed', orderDetails.paymentConfirmedAt],
                          ['Preparation Started', orderDetails.startedAt],
                          ['Ready for Pickup', orderDetails.readyAt],
                          ['Fulfilled', orderDetails.fulfilledAt],
                        ].filter(([, v]) => v).map(([label, val]) => (
                          <div key={label as string} className="flex justify-between text-xs">
                            <span className="text-slate-400">{label}:</span>
                            <span className="text-slate-300 font-mono">{new Date(val as string).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </DetailCard>
                  )}

                  {(orderDetails.estimatedPrepMinutes !== undefined || orderDetails.actualPrepMinutes !== undefined) && (
                    <DetailCard label="Preparation Time">
                      <div className="space-y-1 text-sm">
                        {orderDetails.estimatedPrepMinutes !== undefined && (
                          <div className="flex justify-between">
                            <span className="text-slate-400">Estimated:</span>
                            <span className="text-orange-500 font-semibold">{orderDetails.estimatedPrepMinutes} min</span>
                          </div>
                        )}
                        {orderDetails.actualPrepMinutes !== undefined && (
                          <div className="flex justify-between">
                            <span className="text-slate-400">Actual:</span>
                            <span className="text-green-500 font-semibold">{orderDetails.actualPrepMinutes} min</span>
                          </div>
                        )}
                      </div>
                    </DetailCard>
                  )}

                  {orderDetails.delayReported && (
                    <div className="bg-yellow-950/20 rounded-xl border border-yellow-500/30 p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle size={16} className="text-yellow-500" />
                        <div className="text-[10px] text-yellow-500 uppercase tracking-widest font-bold">Delay Reported</div>
                      </div>
                      {orderDetails.delayReason && <div className="text-slate-300 text-sm">{orderDetails.delayReason}</div>}
                    </div>
                  )}

                  {(orderDetails.cancelledAt || orderDetails.cancellationReason) && (
                    <div className="bg-red-950/20 rounded-xl border border-red-500/30 p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <X size={16} className="text-red-500" />
                        <div className="text-[10px] text-red-500 uppercase tracking-widest font-bold">Order Cancelled</div>
                      </div>
                      {orderDetails.cancelledAt && <div className="text-xs text-slate-400">Cancelled: {new Date(orderDetails.cancelledAt).toLocaleString()}</div>}
                      {orderDetails.cancellationReason && <div className="text-slate-300 text-sm">Reason: {orderDetails.cancellationReason}</div>}
                      {orderDetails.cancelledBy && <div className="text-xs text-slate-400">Cancelled by: {orderDetails.cancelledBy}</div>}
                    </div>
                  )}

                  {(orderDetails.refundedAt || orderDetails.refundReason || orderDetails.refundAmount !== undefined) && (
                    <div className="bg-red-950/20 rounded-xl border border-red-500/30 p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <X size={16} className="text-red-500" />
                        <div className="text-[10px] text-red-500 uppercase tracking-widest font-bold">Order Refunded</div>
                      </div>
                      {orderDetails.refundedAt && <div className="text-xs text-slate-400">Refunded: {new Date(orderDetails.refundedAt).toLocaleString()}</div>}
                      {orderDetails.refundAmount !== undefined && (
                        <div className="text-slate-300 text-sm font-semibold">
                          Amount: {new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(orderDetails.refundAmount)}
                        </div>
                      )}
                      {orderDetails.refundReason && <div className="text-slate-300 text-sm">Reason: {orderDetails.refundReason}</div>}
                    </div>
                  )}

                  {orderDetails.notes && (
                    <DetailCard label="Notes">
                      <div className="text-slate-300 text-sm">{orderDetails.notes}</div>
                    </DetailCard>
                  )}
                </>
              )}
            </div>
            <div className="text-[9px] text-slate-700 uppercase tracking-wider pt-2">
              💡 Demo Mode: Click refresh to simulate order progress
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-slate-950/50 rounded-xl border border-slate-800 p-4 space-y-2">
      <div className="text-[10px] text-slate-500 uppercase tracking-widest">{label}</div>
      {children}
    </div>
  );
}
