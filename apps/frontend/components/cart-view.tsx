'use client';

import Link from 'next/link';
import { formatCurrency } from '../lib/utils';
import { useCart } from './cart-provider';

export function CartView() {
  const { items, subtotal, removeItem, updateQuantity } = useCart();
  const deliveryFee = subtotal >= 150000 ? 0 : items.length > 0 ? 10000 : 0;
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-black/15 bg-white p-8 text-center shadow-soft">
        <p className="text-lg font-semibold text-ink">Your cart is empty.</p>
        <p className="mt-2 text-sm text-black/60">
          Add your first set to start checkout.
        </p>
        <Link
          className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white"
          href="/"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr,0.8fr]">
      <div className="space-y-4">
        {items.map((item) => (
          <div
            className="flex gap-4 rounded-[2rem] bg-white p-4 shadow-soft"
            key={`${item.productId}-${item.size ?? 'default'}`}
          >
            <img
              alt={item.name}
              className="h-28 w-24 rounded-2xl object-cover"
              src={item.image}
            />
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <p className="text-lg font-semibold text-ink">{item.name}</p>
                <p className="text-sm text-black/60">
                  Size: {item.size ?? 'Standard'}
                </p>
                <p className="mt-2 text-sm font-semibold text-berry">
                  {formatCurrency(item.price)}
                </p>
              </div>
              <div className="flex items-center justify-between gap-4">
                <input
                  className="w-20 rounded-full border border-black/10 px-4 py-2 text-sm"
                  min={1}
                  type="number"
                  value={item.quantity}
                  onChange={(event) =>
                    updateQuantity(item.productId, Number(event.target.value), item.size)
                  }
                />
                <button
                  className="text-sm font-medium text-black/50 transition hover:text-red-600"
                  onClick={() => removeItem(item.productId, item.size)}
                  type="button"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <aside className="h-fit rounded-[2rem] bg-ink p-6 text-white shadow-soft">
        <p className="text-sm uppercase tracking-[0.3em] text-white/60">Summary</p>
        <div className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery</span>
            <span>{deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee)}</span>
          </div>
          <div className="flex justify-between border-t border-white/10 pt-3 text-base font-semibold">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
        <Link
          className="mt-6 inline-flex w-full justify-center rounded-full bg-white px-6 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-ink"
          href="/checkout"
        >
          Checkout With Mobile Money
        </Link>
      </aside>
    </div>
  );
}
