import { render, screen } from '@testing-library/react';
import { CartProvider } from './cart-provider';
import { ProductCard } from './product-card';

describe('ProductCard', () => {
  it('renders product details for storefront cards', () => {
    render(
      <CartProvider>
        <ProductCard
          product={{
            id: 'prod_1',
            name: 'Noir Lace Set',
            slug: 'noir-lace-set',
            description: 'Elegant black lace set.',
            price: 85000,
            compareAtPrice: 98000,
            currency: 'UGX',
            inventory: 10,
            featured: true,
            active: true,
            images: ['/products/lyn1.png'],
            sizes: ['S', 'M', 'L'],
          }}
        />
      </CartProvider>,
    );

    expect(screen.getByText('Noir Lace Set')).toBeInTheDocument();
    expect(screen.getByText(/Sizes: S, M, L/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add To Cart/i })).toBeInTheDocument();
  });
});
