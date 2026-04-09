'use client';

import Link from 'next/link';
import { useCart } from './cart-provider';

export function CartBadge() {
  const { itemCount } = useCart();

  return (
    <Link
      className="fixed bottom-4 right-4 z-30 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-soft"
      href="/cart"
    >
      Cart ({itemCount})
    </Link>
  );
}
