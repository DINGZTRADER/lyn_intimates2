import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '../../../components/add-to-cart-button';
import { ApiError, getProduct } from '../../../lib/api';
import { formatCurrency } from '../../../lib/utils';

export const dynamic = 'force-dynamic';

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  try {
    const product = await getProduct(params.slug);

    return (
      <div className="grid gap-8 lg:grid-cols-[1fr,0.9fr]">
        <div className="overflow-hidden rounded-[2.5rem] bg-white shadow-soft">
          <img alt={product.name} className="h-full w-full object-cover" src={product.images[0]} />
        </div>
        <div className="space-y-6 rounded-[2.5rem] bg-white p-8 shadow-soft">
          <Link className="text-sm font-semibold text-berry" href="/">
            Back to shop
          </Link>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-berry">LYN Intimates</p>
            <h1 className="mt-2 text-4xl font-semibold text-ink">{product.name}</h1>
          </div>
          <div className="flex items-end gap-3">
            <p className="text-3xl font-semibold text-ink">
              {formatCurrency(product.price, product.currency)}
            </p>
            {product.compareAtPrice ? (
              <p className="text-base text-black/40 line-through">
                {formatCurrency(product.compareAtPrice, product.currency)}
              </p>
            ) : null}
          </div>
          <p className="text-base leading-7 text-black/70">{product.description}</p>
          <div className="rounded-[2rem] bg-sand p-4">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-black/50">
              Why it converts
            </p>
            <ul className="mt-3 space-y-2 text-sm text-black/70">
              <li>Fast mobile-first purchase flow</li>
              <li>Visible size options before checkout</li>
              <li>Inventory-aware product detail page</li>
            </ul>
          </div>
          <AddToCartButton product={product} />
        </div>
      </div>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    return (
      <div className="rounded-[2.5rem] bg-white p-8 text-sm text-black/70 shadow-soft">
        This product is temporarily unavailable. Please return to the catalog and try
        again shortly.
      </div>
    );
  }
}
