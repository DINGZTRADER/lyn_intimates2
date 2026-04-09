'use client';

import { useRouter } from 'next/navigation';
import { AddProductForm } from './add-product-form';
import { AdminOverview } from '../lib/types';
import { formatCurrency } from '../lib/utils';

export function AdminDashboard({ overview }: { overview: AdminOverview }) {
  const router = useRouter();
  const separator = String.fromCharCode(8226);

  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[2rem] bg-ink p-6 text-white shadow-soft">
          <p className="text-sm uppercase tracking-[0.3em] text-white/60">Paid revenue</p>
          <p className="mt-4 text-3xl font-semibold">{formatCurrency(overview.revenue)}</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-soft">
          <p className="text-sm uppercase tracking-[0.3em] text-black/50">Paid orders</p>
          <p className="mt-4 text-3xl font-semibold text-ink">{overview.paidOrdersCount}</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-soft">
          <p className="text-sm uppercase tracking-[0.3em] text-black/50">
            Average order value
          </p>
          <p className="mt-4 text-3xl font-semibold text-ink">
            {formatCurrency(overview.averageOrderValue)}
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.85fr,1.15fr]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-berry">Catalog</p>
              <h2 className="text-2xl font-semibold text-ink">Add product</h2>
            </div>
            <button
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-black/70"
              onClick={async () => {
                await fetch('/api/admin/logout', { method: 'POST' });
                router.push('/admin/login');
                router.refresh();
              }}
              type="button"
            >
              Log out
            </button>
          </div>
          <AddProductForm />
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-soft">
          <p className="text-sm uppercase tracking-[0.3em] text-berry">Orders</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Recent activity</h2>
          <div className="mt-6 space-y-4">
            {overview.orders.map((order) => (
              <div
                className="rounded-[1.5rem] border border-black/5 bg-sand p-4"
                key={order.id}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{order.orderNumber}</p>
                    <p className="text-sm text-black/60">
                      {order.customer.fullName} {separator} {order.district}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-berry">
                      {formatCurrency(order.totalAmount)}
                    </p>
                    <p className="text-xs uppercase tracking-[0.2em] text-black/40">
                      {order.status}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-black/60">
                  {order.items.map((item) => (
                    <span
                      className="rounded-full bg-white px-3 py-1"
                      key={`${order.id}-${item.productName}-${item.size}`}
                    >
                      {item.productName} x {item.quantity}
                      {item.size ? ` ${separator} ${item.size}` : ''}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
