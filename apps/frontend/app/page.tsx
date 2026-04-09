import Link from 'next/link';
import { ProductCard } from '../components/product-card';
import { getProducts } from '../lib/api';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let products: Awaited<ReturnType<typeof getProducts>> = [];
  let catalogUnavailable = false;

  try {
    products = await getProducts();
  } catch {
    catalogUnavailable = true;
  }

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-[2.5rem] bg-ink px-6 py-12 text-white shadow-soft sm:px-10">
        <div className="grid gap-8 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-white/60">
              Mobile money checkout for Uganda
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight sm:text-5xl">
              Lingerie that feels premium. Checkout that feels instant.
            </h1>
            <p className="mt-5 max-w-xl text-base text-white/70">
              Shop curated intimate wear, pay with MTN MoMo first, and fall back to
              WhatsApp support if a payment prompt fails.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-ink"
                href="#products"
              >
                Shop Now
              </Link>
              <Link
                className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white"
                href="/checkout"
              >
                Fast Checkout
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {products.slice(0, 4).map((product) => (
              <div
                className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5"
                key={product.id}
              >
                <img
                  alt={product.name}
                  className="h-full w-full object-cover"
                  src={product.images[0]}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 rounded-[2rem] bg-white p-6 shadow-soft md:grid-cols-3">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-berry">Speed</p>
          <p className="mt-2 text-lg font-semibold text-ink">Minimal-step checkout</p>
          <p className="mt-2 text-sm text-black/60">
            Customer details and payment request in one flow, built for mobile.
          </p>
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-berry">Trust</p>
          <p className="mt-2 text-lg font-semibold text-ink">Mobile money first</p>
          <p className="mt-2 text-sm text-black/60">
            MTN MoMo request-to-pay support with Airtel structure ready.
          </p>
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-berry">Recovery</p>
          <p className="mt-2 text-lg font-semibold text-ink">WhatsApp fallback</p>
          <p className="mt-2 text-sm text-black/60">
            Failed payment? Customer can jump straight to WhatsApp support.
          </p>
        </div>
      </section>

      <section className="space-y-6" id="products">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-berry">Catalog</p>
            <h2 className="mt-2 text-3xl font-semibold text-ink">Best sellers</h2>
          </div>
          <Link className="text-sm font-semibold text-berry" href="/cart">
            View cart
          </Link>
        </div>
        {catalogUnavailable ? (
          <div className="rounded-[2rem] bg-white p-6 text-sm text-black/70 shadow-soft">
            The storefront is temporarily unavailable. Refresh in a moment or continue
            with WhatsApp support.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
