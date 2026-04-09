'use client';

import { useState } from 'react';
import { Product } from '../lib/types';
import { useCart } from './cart-provider';

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(product.sizes[0] ?? '');
  const [added, setAdded] = useState(false);
  const outOfStock = product.inventory <= 0;
  const maxQuantity = Math.max(product.inventory, 1);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm font-medium text-ink">
          Size
          <select
            className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3"
            value={size}
            onChange={(event) => setSize(event.target.value)}
          >
            {product.sizes.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-ink">
          Qty
          <input
            className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3"
            min={1}
            max={maxQuantity}
            type="number"
            value={quantity}
            onChange={(event) => {
              const value = Number(event.target.value);
              setQuantity(Number.isFinite(value) ? Math.min(Math.max(value, 1), maxQuantity) : 1);
            }}
          />
        </label>
      </div>
      <button
        className="w-full rounded-full bg-ink px-6 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-berry"
        onClick={() => {
          if (outOfStock) {
            return;
          }

          addItem(product, quantity, size);
          setAdded(true);
          setTimeout(() => setAdded(false), 1500);
        }}
        disabled={outOfStock}
        type="button"
      >
        {outOfStock ? 'Out Of Stock' : added ? 'Added To Cart' : 'Add To Cart'}
      </button>
    </div>
  );
}
