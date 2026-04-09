'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function AdminLoginForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <form
      className="space-y-4 rounded-[2rem] bg-white p-8 shadow-soft"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData(event.currentTarget);
        const response = await fetch('/api/admin/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: formData.get('username'),
            password: formData.get('password'),
          }),
        });

        const body = await response.json();

        if (!response.ok) {
          setError(body.message ?? 'Login failed');
          setLoading(false);
          return;
        }

        router.push('/admin');
        router.refresh();
      }}
    >
      <p className="text-sm uppercase tracking-[0.3em] text-berry">Admin</p>
      <h1 className="text-3xl font-semibold text-ink">Dashboard access</h1>
      <input
        className="w-full rounded-2xl border border-black/10 px-4 py-3"
        defaultValue="admin"
        name="username"
        placeholder="Username"
        required
      />
      <input
        className="w-full rounded-2xl border border-black/10 px-4 py-3"
        name="password"
        placeholder="Password"
        required
        type="password"
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button
        className="w-full rounded-full bg-ink px-6 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-white"
        disabled={loading}
        type="submit"
      >
        {loading ? 'Signing In...' : 'Sign In'}
      </button>
    </form>
  );
}
