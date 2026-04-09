import Link from 'next/link';
import './globals.css';
import { CartBadge } from '../components/cart-badge';
import { CartProvider } from '../components/cart-provider';

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-[#fcfaf7]/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link className="text-lg font-semibold tracking-[0.35em] text-ink" href="/">
          LYN INTIMATES
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium text-black/70">
          <Link href="/">Shop</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/admin/login">Admin</Link>
        </nav>
      </div>
    </header>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Header />
          <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
          <CartBadge />
        </CartProvider>
      </body>
    </html>
  );
}
