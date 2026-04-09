'use client';

import Link from 'next/link';
import { Product } from '../lib/types';
import { formatCurrency } from '../lib/utils';
import { AddToCartButton } from './add-to-cart-button';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-soft">
      <Link className="block" href={`/products/${product.slug}`}>
        <div className="aspect-[4/5] overflow-hidden bg-sand">
          <img
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
            src={product.images[0]}
          />
        </div>
      </Link>
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link
              className="text-lg font-semibold text-ink transition hover:text-berry"
              href={`/products/${product.slug}`}
            >
              {product.name}
            </Link>
            <p className="mt-1 text-sm text-black/60">
              Sizes: {product.sizes.join(', ')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-base font-semibold text-ink">
              {formatCurrency(product.price, product.currency)}
            </p>
            {product.compareAtPrice ? (
              <p className="text-sm text-black/40 line-through">
                {formatCurrency(product.compareAtPrice, product.currency)}
              </p>
            ) : null}
          </div>
        </div>
        <p className="text-sm text-black/70">{product.description}</p>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
