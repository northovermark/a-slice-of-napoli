import { useEffect } from 'react';
import { X, Mic } from 'lucide-react';
import { CartItem } from '../types';

interface Props {
  isOpen: boolean;
  cart: CartItem[];
  cartTotal: number;
  cartCount: number;
  isAssistantConnecting: boolean;
  onOpen: () => void;
  onClose: () => void;
  onCheckout: () => void;
  onVoiceStart: () => void;
}

export function CartBottomSheet({
  isOpen,
  cart,
  cartTotal,
  cartCount,
  isAssistantConnecting,
  onOpen,
  onClose,
  onCheckout,
  onVoiceStart,
}: Props) {
  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Voice FAB */}
      <div className="fixed bottom-6 left-6 z-40">
        <button
          onClick={onVoiceStart}
          disabled={isAssistantConnecting}
          aria-label={isAssistantConnecting ? 'Connecting to voice assistant' : 'Start voice order'}
          className="py-3 px-6 bg-orange-600 hover:bg-orange-700 rounded-full font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
        >
          <Mic size={20} aria-hidden="true" />
          {isAssistantConnecting ? 'Connecting...' : 'Voice'}
        </button>
      </div>

      {/* Cart FAB */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={onOpen}
          aria-label={`Cart, ${cartCount} item${cartCount !== 1 ? 's' : ''}`}
          className="bg-orange-600 text-white rounded-full w-16 h-16 flex items-center justify-center font-bold text-xl shadow-lg hover:bg-orange-700 transition ring-2 ring-white focus:outline-none focus:ring-orange-500"
        >
          <span aria-hidden="true">{cartCount}</span>
        </button>
      </div>

      {/* Bottom sheet overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50"
          onClick={onClose}
          aria-hidden="true"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl border-t border-stone-200 max-h-[80vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-heading text-2xl font-bold text-stone-900">Your Cart</h2>
                <button
                  onClick={onClose}
                  aria-label="Close cart"
                  className="text-stone-400 hover:text-stone-700 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 rounded-lg p-1"
                >
                  <X size={24} aria-hidden="true" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="text-stone-400 text-center py-8">Your cart is empty</p>
              ) : (
                <>
                  <ul className="space-y-2 mb-6">
                    {cart.map((item) => (
                      <li key={item.id} className="flex justify-between items-center bg-stone-50 p-3 rounded-xl">
                        <div className="flex-1">
                          <p className="text-stone-900 font-semibold">{item.name}</p>
                          <p className="text-xs text-stone-400">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-orange-600 font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-stone-100 pt-4 mb-6">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-stone-500">Subtotal</span>
                      <span className="text-stone-900 font-semibold">${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xl font-bold">
                      <span className="text-stone-900">Total</span>
                      <span className="text-orange-600">${cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => { onClose(); onCheckout(); }}
                    className="w-full bg-orange-600 text-white py-3 rounded-full font-bold hover:bg-orange-700 transition shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                  >
                    Review Order
                  </button>
                  <button
                    onClick={onClose}
                    className="w-full bg-stone-100 text-stone-900 py-3 rounded-full font-semibold mt-2 hover:bg-stone-200 transition focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    Add More Items
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
