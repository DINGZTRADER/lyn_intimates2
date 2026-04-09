import { CartView } from '../../components/cart-view';

export default function CartPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-berry">Cart</p>
        <h1 className="mt-2 text-4xl font-semibold text-ink">Review your order</h1>
      </div>
      <CartView />
    </div>
  );
}
