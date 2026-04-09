'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function AddProductForm() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  return (
    <form
      className="space-y-4 rounded-[2rem] bg-white p-6 shadow-soft"
      onSubmit={async (event) => {
        event.preventDefault();
        setError('');
        setMessage('');

        const formData = new FormData(event.currentTarget);
        const payload = {
          name: formData.get('name'),
          description: formData.get('description'),
          price: Number(formData.get('price')),
          compareAtPrice: Number(formData.get('compareAtPrice') || 0) || undefined,
          inventory: Number(formData.get('inventory')),
          featured: formData.get('featured') === 'on',
          active: true,
          images: String(formData.get('images'))
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean),
          sizes: String(formData.get('sizes'))
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean),
        };

        const response = await fetch('/api/admin/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const body = await response.json();

        if (!response.ok) {
          setError(body.message ?? 'Product creation failed');
          return;
        }

        event.currentTarget.reset();
        setMessage(`Added ${body.name}`);
        router.refresh();
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <input
          className="rounded-2xl border border-black/10 px-4 py-3"
          name="name"
          placeholder="Product name"
          required
        />
        <input
          className="rounded-2xl border border-black/10 px-4 py-3"
          name="price"
          placeholder="Price"
          required
          type="number"
        />
        <input
          className="rounded-2xl border border-black/10 px-4 py-3"
          name="compareAtPrice"
          placeholder="Compare at price"
          type="number"
        />
        <input
          className="rounded-2xl border border-black/10 px-4 py-3"
          name="inventory"
          placeholder="Inventory"
          required
          type="number"
        />
      </div>
      <textarea
        className="min-h-28 w-full rounded-2xl border border-black/10 px-4 py-3"
        name="description"
        placeholder="Description"
        required
      />
      <input
        className="w-full rounded-2xl border border-black/10 px-4 py-3"
        defaultValue="/products/lyn1.png"
        name="images"
        placeholder="Comma-separated image URLs"
        required
      />
      <input
        className="w-full rounded-2xl border border-black/10 px-4 py-3"
        defaultValue="S,M,L"
        name="sizes"
        placeholder="Comma-separated sizes"
        required
      />
      <label className="flex items-center gap-3 text-sm font-medium text-black/70">
        <input name="featured" type="checkbox" />
        Feature on homepage
      </label>
      {message ? <p className="text-sm text-green-700">{message}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button
        className="rounded-full bg-ink px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white"
        type="submit"
      >
        Add Product
      </button>
    </form>
  );
}
