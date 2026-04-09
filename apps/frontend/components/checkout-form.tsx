'use client';

import { useState } from 'react';
import { useCart } from './cart-provider';
import { formatCurrency } from '../lib/utils';

type CheckoutResponse = {
  order: {
    id: string;
    orderNumber: string;
    totalAmount: number;
  };
  payment: {
    status: string;
    message: string;
    fallbackLink: string;
  };
};

export function CheckoutForm() {
  const { items, subtotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckoutResponse | null>(null);
  const [error, setError] = useState('');
  const deliveryFee = subtotal >= 150000 ? 0 : items.length > 0 ? 10000 : 0;
  const total = subtotal + deliveryFee;

  async function handleSubmit(formData: FormData) {
    if (items.length === 0) {
      setError('Add at least one item before checking out.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: formData.get('fullName'),
          email: formData.get('email'),
          phone: formData.get('phone'),
          district: formData.get('district'),
          deliveryAddress: formData.get('deliveryAddress'),
          notes: formData.get('notes'),
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
          })),
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message ?? 'Checkout failed');
      }

      setResult(body);
      clearCart();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Checkout is temporarily unavailable.',
      );
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0 && !result) {
    return (
      <div className="rounded-[2rem] bg-white p-8 shadow-soft">
        <p className="text-lg font-semibold text-ink">Your cart is empty.</p>
      </div>
    );
  }

  if (result) {
    return (
      <div className="rounded-[2rem] bg-white p-8 shadow-soft">
        <p className="text-sm uppercase tracking-[0.3em] text-berry">Order received</p>
        <h2 className="mt-3 text-3xl font-semibold text-ink">{result.order.orderNumber}</h2>
        <p className="mt-3 text-black/70">{result.payment.message}</p>
        <p className="mt-6 text-sm font-semibold text-ink">
          Total: {formatCurrency(result.order.totalAmount)}
        </p>
        <a
          className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white"
          href={result.payment.fallbackLink}
          rel="noreferrer"
          target="_blank"
        >
          Need Help On WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
      <form
        className="space-y-4 rounded-[2rem] bg-white p-6 shadow-soft"
        onSubmit={async (event) => {
          event.preventDefault();
          await handleSubmit(new FormData(event.currentTarget));
        }}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <input
            className="rounded-2xl border border-black/10 px-4 py-3"
            name="fullName"
            placeholder="Full name"
            required
          />
          <input
            className="rounded-2xl border border-black/10 px-4 py-3"
            name="phone"
            placeholder="0771234567"
            required
          />
          <input
            className="rounded-2xl border border-black/10 px-4 py-3"
            name="email"
            placeholder="Email address"
            type="email"
          />
          <input
            className="rounded-2xl border border-black/10 px-4 py-3"
            name="district"
            placeholder="District"
            required
          />
        </div>
        <input
          className="w-full rounded-2xl border border-black/10 px-4 py-3"
          name="deliveryAddress"
          placeholder="Delivery address"
          required
        />
        <textarea
          className="min-h-28 w-full rounded-2xl border border-black/10 px-4 py-3"
          name="notes"
          placeholder="Order notes or delivery instructions"
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          className="w-full rounded-full bg-berry px-6 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-white"
          disabled={loading}
          type="submit"
        >
          {loading ? 'Processing...' : 'Confirm Order'}
        </button>
      </form>
      <aside className="rounded-[2rem] bg-ink p-6 text-white shadow-soft">
        <p className="text-sm uppercase tracking-[0.3em] text-white/60">Fast checkout</p>
        <p className="mt-3 text-3xl font-semibold">Mobile money first.</p>
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <div className="flex justify-between gap-4 text-sm" key={`${item.productId}-${item.size}`}>
              <div>
                <p>{item.name}</p>
                <p className="text-white/60">
                  {item.size} x {item.quantity}
                </p>
              </div>
              <span>{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-3 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery</span>
            <span>{deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee)}</span>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
