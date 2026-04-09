export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  inventory: number;
  featured: boolean;
  active: boolean;
  images: string[];
  sizes: string[];
};

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size?: string;
  quantity: number;
};

export type AdminOverview = {
  revenue: number;
  paidOrdersCount: number;
  averageOrderValue: number;
  orders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    district: string;
    createdAt: string;
    customer: {
      fullName: string;
      email: string | null;
      phone: string | null;
    };
    items: Array<{
      productName: string;
      quantity: number;
      size: string | null;
    }>;
  }>;
};
