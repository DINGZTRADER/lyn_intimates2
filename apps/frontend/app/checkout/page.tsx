import { CheckoutForm } from '../../components/checkout-form';

export default function CheckoutPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-berry">Checkout</p>
        <h1 className="mt-2 text-4xl font-semibold text-ink">Complete your payment</h1>
      </div>
      <CheckoutForm />
    </div>
  );
}
