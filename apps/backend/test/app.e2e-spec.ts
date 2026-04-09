import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { OrdersController } from '../src/orders/orders.controller';
import { OrdersService } from '../src/orders/orders.service';
import { PaymentsController } from '../src/payments/payments.controller';
import { PaymentsService } from '../src/payments/payments.service';
import { ProductsController } from '../src/products/products.controller';
import { ProductsService } from '../src/products/products.service';

describe('API endpoints', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProductsController, OrdersController, PaymentsController],
      providers: [
        {
          provide: ProductsService,
          useValue: {
            findAll: jest.fn().mockResolvedValue([
              {
                id: 'prod_1',
                name: 'Noir Lace Set',
                slug: 'noir-lace-set',
                price: 85000,
              },
            ]),
          },
        },
        {
          provide: OrdersService,
          useValue: {
            create: jest.fn().mockResolvedValue({
              id: 'order_1',
              orderNumber: 'LYN-1000',
              status: 'PENDING_PAYMENT',
              totalAmount: 95000,
            }),
          },
        },
        {
          provide: PaymentsService,
          useValue: {
            initiate: jest.fn().mockResolvedValue({
              paymentId: 'pay_1',
              orderId: 'order_1',
              status: 'PAID',
              provider: 'MTN_MOMO',
              fallbackLink: 'https://wa.me/256700000000',
            }),
            handleMtnWebhook: jest.fn().mockResolvedValue({ ok: true }),
          },
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/products returns products', async () => {
    const response = await request(app.getHttpServer()).get('/api/products').expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].slug).toBe('noir-lace-set');
  });

  it('POST /api/orders creates an order', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/orders')
      .send({
        fullName: 'Test Customer',
        email: 'customer@example.com',
        phone: '0771234567',
        district: 'Kampala',
        deliveryAddress: 'Ntinda',
        items: [
          {
            productId: 'prod_1',
            quantity: 1,
            size: 'M',
          },
        ],
      })
      .expect(201);

    expect(response.body.orderNumber).toBe('LYN-1000');
  });

  it('POST /api/payments/initiate starts payment flow', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/payments/initiate')
      .send({
        orderId: 'order_1',
        provider: 'MTN_MOMO',
        msisdn: '0771234567',
      })
      .expect(201);

    expect(response.body.status).toBe('PAID');
    expect(response.body.provider).toBe('MTN_MOMO');
  });
});
