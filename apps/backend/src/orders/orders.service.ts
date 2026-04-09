import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateOrderDto } from './dto/create-order.dto';

type NumberLike = { toString(): string } | number;

type OrderStatusValue =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PAYMENT_FAILED'
  | 'FULFILLED'
  | 'CANCELLED';

type ProductRecord = {
  id: string;
  name: string;
  price: NumberLike;
};

type UserRecord = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
};

type OrderItemRecord = {
  id: string;
  productId: string;
  productName: string;
  size: string | null;
  quantity: number;
  unitPrice: NumberLike;
  totalPrice: NumberLike;
};

type PaymentRecord = {
  amount: NumberLike;
  createdAt: Date;
  updatedAt: Date;
} & Record<string, unknown>;

type OrderRecord = {
  id: string;
  orderNumber: string;
  status: OrderStatusValue;
  subtotal: NumberLike;
  deliveryFee: NumberLike;
  totalAmount: NumberLike;
  currency: string;
  deliveryAddress: string;
  district: string;
  notes: string | null;
  createdAt: Date;
  items?: OrderItemRecord[];
  user?: UserRecord;
  payments?: PaymentRecord[];
};

function decimalToNumber(value: NumberLike | null | undefined) {
  if (value === null || value === undefined) {
    return null;
  }

  return Number(value);
}

@Injectable()
export class OrdersService {
  constructor(private readonly database: DatabaseService) {}

  private serializeOrder(order: OrderRecord) {
    return {
      ...order,
      subtotal: decimalToNumber(order.subtotal),
      deliveryFee: decimalToNumber(order.deliveryFee),
      totalAmount: decimalToNumber(order.totalAmount),
      createdAt: order.createdAt.toISOString(),
      items: order.items?.map((item) => ({
        ...item,
        unitPrice: decimalToNumber(item.unitPrice),
        totalPrice: decimalToNumber(item.totalPrice),
      })),
    };
  }

  async create(input: CreateOrderDto) {
    if (input.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    const productIds = input.items.map((item) => item.productId);
    const products = (await this.database.product.findMany({
      where: {
        id: {
          in: productIds,
        },
        active: true,
      },
    })) as ProductRecord[];

    if (products.length !== productIds.length) {
      throw new NotFoundException('One or more products are unavailable');
    }

    const productMap = new Map(products.map((product) => [product.id, product]));
    const subtotal = input.items.reduce((sum, item) => {
      const product = productMap.get(item.productId);

      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }

      return sum + decimalToNumber(product.price)! * item.quantity;
    }, 0);

    const deliveryFee = subtotal >= 150000 ? 0 : 10000;
    const totalAmount = subtotal + deliveryFee;
    const orderNumber = `LYN-${Date.now()}`;

    const order = (await this.database.$transaction(async (tx: any) => {
      let user = input.email
        ? ((await tx.user.findUnique({ where: { email: input.email } })) as UserRecord | null)
        : null;

      if (!user && input.phone) {
        user = (await tx.user.findUnique({
          where: { phone: input.phone },
        })) as UserRecord | null;
      }

      if (!user) {
        user = (await tx.user.create({
          data: {
            fullName: input.fullName,
            email: input.email ?? null,
            phone: input.phone,
          },
        })) as UserRecord;
      } else {
        user = (await tx.user.update({
          where: { id: user.id },
          data: {
            fullName: input.fullName,
            email: input.email ?? user.email,
            phone: input.phone,
          },
        })) as UserRecord;
      }

      return tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          status: 'PENDING_PAYMENT',
          subtotal,
          deliveryFee,
          totalAmount,
          currency: 'UGX',
          district: input.district,
          deliveryAddress: input.deliveryAddress,
          notes: input.notes ?? null,
          items: {
            create: input.items.map((item) => {
              const product = productMap.get(item.productId)!;
              return {
                productId: product.id,
                productName: product.name,
                quantity: item.quantity,
                size: item.size ?? null,
                unitPrice: product.price,
                totalPrice: decimalToNumber(product.price)! * item.quantity,
              };
            }),
          },
        },
        include: {
          items: true,
          user: true,
        },
      });
    })) as OrderRecord;

    return this.serializeOrder(order);
  }

  async findOne(id: string) {
    const order = (await this.database.order.findUnique({
      where: { id },
      include: {
        items: true,
        user: true,
        payments: true,
      },
    })) as OrderRecord | null;

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return {
      ...this.serializeOrder(order),
      payments: (order.payments ?? []).map((payment) => ({
        ...payment,
        amount: decimalToNumber(payment.amount),
        createdAt: payment.createdAt.toISOString(),
        updatedAt: payment.updatedAt.toISOString(),
      })),
    };
  }
}
