import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

type NumberLike = { toString(): string } | number;

type AdminOrderRecord = {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: NumberLike;
  district: string;
  createdAt: Date;
  user: {
    fullName: string;
    email: string | null;
    phone: string | null;
  };
  items: Array<{
    productName: string;
    quantity: number;
    size: string | null;
  }>;
};

function decimalToNumber(value: NumberLike | null | undefined) {
  if (value === null || value === undefined) {
    return null;
  }

  return Number(value);
}

@Injectable()
export class AdminService {
  constructor(private readonly database: DatabaseService) {}

  async getOverview() {
    const [paidRevenue, paidOrdersCount, orders] = await Promise.all([
      this.database.order.aggregate({
        where: { status: 'PAID' },
        _sum: { totalAmount: true },
      }),
      this.database.order.count({
        where: { status: 'PAID' },
      }),
      this.database.order.findMany({
        take: 12,
        orderBy: { createdAt: 'desc' },
        include: {
          user: true,
          items: true,
        },
      }),
    ]);
    const recentOrders = orders as AdminOrderRecord[];

    return {
      revenue: decimalToNumber(paidRevenue._sum.totalAmount) ?? 0,
      paidOrdersCount,
      averageOrderValue:
        paidOrdersCount > 0
          ? Math.round(
              (decimalToNumber(paidRevenue._sum.totalAmount) ?? 0) / paidOrdersCount,
            )
          : 0,
      orders: recentOrders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: decimalToNumber(order.totalAmount),
        district: order.district,
        createdAt: order.createdAt.toISOString(),
        customer: {
          fullName: order.user.fullName,
          email: order.user.email,
          phone: order.user.phone,
        },
        items: order.items.map((item) => ({
          productName: item.productName,
          quantity: item.quantity,
          size: item.size,
        })),
      })),
    };
  }
}
