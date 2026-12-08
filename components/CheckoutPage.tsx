import { useState, type FormEvent } from 'react';
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { ArrowLeft, AlertTriangle, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CartItem } from '../types';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.trim() ?? '';
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

interface Props {
  cart: CartItem[];
  cartTotal: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  specialInstructions: string;
  setCustomerName: (v: string) => void;
  setCustomerPhone: (v: string) => void;
  setCustomerEmail: (v: string) => void;
  setSpecialInstructions: (v: string) => void;
  isSending: boolean;
  isStoreClosed: boolean;
  submissionError: string | null;
  stripeClientSecret: string | null;
  paymentTotal: number | null;
  onBack: () => void;
  onProceedToPayment: () => void;
  onPaymentComplete: (paymentIntentId: string) => Promise<void>;
  onCancelPayment: () => void;
}

const labelClass = 'text-[11px] font-semibold text-stone-500 uppercase tracking-wider';

interface StripeCardFormProps {
  clientSecret: string;
  customerName: string;
  customerEmail: string;
  paymentTotal: number;
  onPaymentComplete: (paymentIntentId: string) => Promise<void>;
  onCancelPayment: () => void;
}

function StripeCardForm({
  clientSecret,
  customerName,
  customerEmail,
  paymentTotal,
  onPaymentComplete,
  onCancelPayment,
}: StripeCardFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    const card = elements.getElement(CardElement);
    if (!card) {
      setPaymentError('Card input is unavailable. Please reload checkout and try again.');
      return;
    }

    setIsProcessing(true);
    setPaymentError(null);
    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card,
          billing_details: {
            name: customerName,
            email: customerEmail || undefined,
          },
        },
      });

      if (error) throw new Error(error.message || 'Card payment failed.');
      if (paymentIntent?.status !== 'succeeded') {
        throw new Error(`Payment was not completed (status: ${paymentIntent?.status ?? 'unknown'}).`);
      }

      await onPaymentComplete(paymentIntent.id);
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : 'Card payment failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl border border-stone-200 bg-white p-4">
        <CardElement options={{
          style: {
            base: { color: '#1c1917', fontSize: '16px', '::placeholder': { color: '#a8a29e' } },
            invalid: { color: '#dc2626' },
          },
        }} />
      </div>
      {paymentError && <p role="alert" className="text-sm text-red-600">{paymentError}</p>}
      <button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full bg-orange-600 text-white py-3 rounded-full font-bold hover:bg-orange-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isProcessing ? 'Processing payment...' : `Pay $${paymentTotal.toFixed(2)}`}
      </button>
      <button
        type="button"
        onClick={onCancelPayment}
        disabled={isProcessing}
        className="w-full text-stone-600 py-2 font-semibold disabled:opacity-50"
      >
        Cancel payment
      </button>
    </form>
  );
}

export function CheckoutPage({
  cart, cartTotal,
  customerName, customerPhone, customerEmail, specialInstructions,
  setCustomerName, setCustomerPhone, setCustomerEmail, setSpecialInstructions,
  isSending, isStoreClosed, submissionError, stripeClientSecret, paymentTotal,
  onBack, onProceedToPayment, onPaymentComplete, onCancelPayment,
}: Props) {
  const isDisabled = isSending || isStoreClosed || !customerName.trim() || !customerPhone.trim();

  return (
    <div className="min-h-screen bg-stone-50 p-4 pt-8">
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-6">
          <button
            onClick={onBack}
            aria-label="Back to menu"
            className="text-stone-600 hover:text-stone-900 mr-4 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 rounded-lg p-1"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="font-heading text-2xl font-bold text-stone-900">Order Review</h1>
        </div>

        <div className="bg-white rounded-2xl p-6 mb-6 border border-stone-200 shadow-sm space-y-1">
          <h2 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-4">Order Summary</h2>
          {cart.map((item) => (
            <div key={item.id} className="flex justify-between py-2 border-b border-stone-100 last:border-b-0">
              <div>
                <p className="text-stone-900 font-medium">{item.name}</p>
                <p className="text-xs text-stone-400">Qty: {item.quantity}</p>
              </div>
              <p className="text-orange-600 font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
          <div className="pt-4 mt-4 border-t border-stone-100">
            <div className="flex justify-between">
              <span className="text-stone-900 font-bold">Total</span>
              <span className="text-orange-600 text-xl font-bold">${cartTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="cp-name" className={labelClass}>
                Name <span className="text-orange-600">*</span>
              </Label>
              <Input
                id="cp-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your name"
                className="h-12 rounded-xl bg-white border-stone-200"
                maxLength={100}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cp-phone" className={labelClass}>
                Phone <span className="text-orange-600">*</span>
              </Label>
              <Input
                id="cp-phone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g. 0412 345 678"
                className="h-12 rounded-xl bg-white border-stone-200"
                maxLength={20}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cp-email" className={labelClass}>
              Email <span className="text-stone-400 normal-case">(optional)</span>
            </Label>
            <Input
              id="cp-email"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="your@email.com"
              className="h-12 rounded-xl bg-white border-stone-200"
              maxLength={150}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cp-instructions" className={labelClass}>
              Special Instructions <span className="text-stone-400 normal-case">(optional)</span>
            </Label>
            <Textarea
              id="cp-instructions"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Any allergies, preferences, or special requests?"
              className="rounded-xl resize-none h-20 bg-white border-stone-200 text-stone-900 placeholder-stone-400"
              maxLength={250}
            />
          </div>
        </div>

        {submissionError && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex gap-3 text-red-600 text-sm mb-6">
            <AlertTriangle size={20} aria-hidden="true" />
            <p>{submissionError}</p>
          </div>
        )}

        {stripeClientSecret && stripePromise && paymentTotal !== null ? (
          <Elements stripe={stripePromise} options={{ clientSecret: stripeClientSecret }}>
            <StripeCardForm
              clientSecret={stripeClientSecret}
              customerName={customerName.trim()}
              customerEmail={customerEmail.trim()}
              paymentTotal={paymentTotal}
              onPaymentComplete={onPaymentComplete}
              onCancelPayment={onCancelPayment}
            />
          </Elements>
        ) : (
          <button
            onClick={onProceedToPayment}
            disabled={isDisabled}
            className="w-full bg-orange-600 text-white py-3 rounded-full font-bold hover:bg-orange-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
          >
            {isSending ? (
              <><Loader2 size={20} className="animate-spin" aria-hidden="true" /> Processing...</>
            ) : isStoreClosed ? (
              'Ordering Paused'
            ) : (
              'Proceed to Payment'
            )}
          </button>
        )}
      </div>
    </div>
  );
}
