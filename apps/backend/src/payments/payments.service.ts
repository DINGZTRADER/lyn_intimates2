import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { DatabaseService } from '../database/database.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { MobileMoneyProvider } from './mobile-money.provider';

type NumberLike = { toString(): string } | number;
type PaymentProviderValue = 'MTN_MOMO' | 'AIRTEL_MONEY' | 'WHATSAPP';
type PaymentStatusValue = 'PENDING' | 'INITIATED' | 'PAID' | 'FAILED';
type OrderStatusValue =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PAYMENT_FAILED'
  | 'FULFILLED'
  | 'CANCELLED';

type OrderWithUser = {
  id: string;
  orderNumber: string;
  totalAmount: NumberLike;
  currency: string;
  user: {
    phone: string | null;
  };
};

type PaymentRecord = {
  id: string;
  orderId: string;
  provider: PaymentProviderValue;
  amount: NumberLike;
  currency: string;
  status: PaymentStatusValue;
  providerReference: string;
  transactionId?: string | null;
  failureReason?: string | null;
};

function toNumber(value: NumberLike | null | undefined) {
  if (value === null || value === undefined) {
    return null;
  }

  return Number(value);
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly configService: ConfigService,
    private readonly mobileMoneyProvider: MobileMoneyProvider,
  ) {}

  private buildWhatsAppFallback(orderNumber: string) {
    const raw = this.configService.get<string>('WHATSAPP_NUMBER') ?? '';
    const normalized = raw.replace(/\D/g, '');
    const message = encodeURIComponent(
      `Hello LYN Intimates, I need help completing payment for order ${orderNumber}.`,
    );

    return normalized ? `https://wa.me/${normalized}?text=${message}` : 'https://wa.me/';
  }

  private normalizeMsisdn(phone: string) {
    const digits = phone.replace(/\D/g, '');

    if (digits.startsWith('256') && digits.length === 12) {
      return digits;
    }

    if (digits.startsWith('0') && digits.length === 10) {
      return `256${digits.slice(1)}`;
    }

    throw new BadRequestException('A valid Uganda phone number is required for payment');
  }

  private normalizeGatewayResponse(
    rawResponse: unknown,
    fallbackProviderReference: string,
  ) {
    const response =
      typeof rawResponse === 'object' && rawResponse !== null
        ? (rawResponse as Record<string, unknown>)
        : {};
    const status = String(response.status ?? 'FAILED').toUpperCase();

    return {
      accepted: response.accepted === true,
      status:
        status === 'PAID' || status === 'INITIATED' || status === 'FAILED'
          ? status
          : 'FAILED',
      providerReference:
        typeof response.providerReference === 'string' && response.providerReference.length > 0
          ? response.providerReference
          : fallbackProviderReference,
      transactionId:
        typeof response.transactionId === 'string' && response.transactionId.length > 0
          ? response.transactionId
          : undefined,
      failureReason:
        typeof response.failureReason === 'string' && response.failureReason.length > 0
          ? response.failureReason
          : undefined,
      rawResponse: response.rawResponse,
    } as const;
  }

  async initiate(input: InitiatePaymentDto) {
    const order = (await this.database.order.findUnique({
      where: { id: input.orderId },
      include: {
        user: true,
      },
    })) as OrderWithUser | null;

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const externalId = `${order.orderNumber}-${Date.now()}`;
    const amount = Number(order.totalAmount);
    const provider: PaymentProviderValue =
      input.provider === 'MTN_MOMO' ? 'MTN_MOMO' : 'AIRTEL_MONEY';
    const existingPaidPayment = (await this.database.payment.findFirst({
      where: {
        orderId: order.id,
        provider,
        status: 'PAID',
      },
      orderBy: {
        createdAt: 'desc',
      },
    })) as PaymentRecord | null;

    if (existingPaidPayment) {
      this.logger.log(
        `payment_initiate_reused orderId=${order.id} provider=${provider} paymentId=${existingPaidPayment.id}`,
      );

      return {
        paymentId: existingPaidPayment.id,
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: existingPaidPayment.status,
        provider: existingPaidPayment.provider,
        amount: toNumber(existingPaidPayment.amount),
        currency: existingPaidPayment.currency,
        fallbackLink: this.buildWhatsAppFallback(order.orderNumber),
        providerReference: existingPaidPayment.providerReference,
        message: 'Payment already confirmed for this order.',
      };
    }

    const payment = (await this.database.payment.create({
      data: {
        orderId: order.id,
        provider,
        providerReference: crypto.randomUUID(),
        externalId,
        amount,
        currency: order.currency,
        status: 'PENDING',
        callbackUrl:
          provider === 'MTN_MOMO'
            ? this.configService.get<string>('MTN_MOMO_CALLBACK_URL')
            : this.configService.get<string>('AIRTEL_CALLBACK_URL'),
      },
    })) as PaymentRecord;

    this.logger.log(
      `payment_initiated orderId=${order.id} provider=${provider} paymentId=${payment.id} externalId=${externalId}`,
    );

    const phone = this.normalizeMsisdn(input.msisdn ?? order.user.phone ?? '');
    const rawGatewayResponse =
      provider === 'MTN_MOMO'
        ? await this.mobileMoneyProvider.requestMtnCollection({
            amount,
            currency: order.currency,
            phone,
            externalId,
            payerMessage: `LYN order ${order.orderNumber}`,
            payeeNote: 'LYN Intimates checkout',
          })
        : await this.mobileMoneyProvider.requestAirtelCollection({
            amount,
            currency: order.currency,
            phone,
            externalId,
            payerMessage: `LYN order ${order.orderNumber}`,
            payeeNote: 'LYN Intimates checkout',
          });
    const gatewayResponse = this.normalizeGatewayResponse(
      rawGatewayResponse,
      payment.providerReference,
    );

    let paymentStatus: PaymentStatusValue = 'FAILED';
    let orderStatus: OrderStatusValue = 'PAYMENT_FAILED';

    if (gatewayResponse.accepted && gatewayResponse.status === 'INITIATED') {
      paymentStatus = 'INITIATED';
      orderStatus = 'PENDING_PAYMENT';
    }

    if (gatewayResponse.accepted && gatewayResponse.status === 'PAID') {
      paymentStatus = 'PAID';
      orderStatus = 'PAID';
    }

    const updated = (await this.database.payment.update({
      where: { id: payment.id },
      data: {
        providerReference: gatewayResponse.providerReference,
        transactionId: gatewayResponse.transactionId,
        status: paymentStatus,
        failureReason: gatewayResponse.failureReason,
        rawResponse:
          gatewayResponse.rawResponse === null
            ? undefined
            : (gatewayResponse.rawResponse as Prisma.InputJsonValue | undefined),
      },
    })) as PaymentRecord & { failureReason?: string | null };

    await this.database.order.update({
      where: { id: order.id },
      data: {
        status: orderStatus,
      },
    });

    if (updated.status === 'FAILED') {
      this.logger.error(
        `payment_failed orderId=${order.id} provider=${provider} paymentId=${updated.id} reason="${updated.failureReason ?? 'unknown'}"`,
      );
    }

    return {
      paymentId: updated.id,
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: updated.status,
      provider: updated.provider,
      amount: toNumber(updated.amount),
      currency: updated.currency,
      fallbackLink: this.buildWhatsAppFallback(order.orderNumber),
      providerReference: updated.providerReference,
      message:
        updated.status === 'PAID'
          ? 'Payment confirmed successfully.'
          : updated.status === 'INITIATED'
            ? 'Mobile money prompt sent. Customer confirmation pending.'
            : updated.failureReason ?? 'Payment could not be initiated.',
    };
  }

  async handleMtnWebhook(payload: Record<string, unknown>) {
    const reference =
      String(payload.externalId ?? payload.providerReference ?? payload.referenceId ?? '');
    const status = String(payload.status ?? '').toUpperCase();
    const transactionId = payload.financialTransactionId
      ? String(payload.financialTransactionId)
      : undefined;

    if (!reference) {
      this.logger.warn('payment_webhook_ignored reason=missing_reference');
      return { ok: false };
    }

    const payment = (await this.database.payment.findFirst({
      where: {
        OR: [{ externalId: reference }, { providerReference: reference }],
      },
      orderBy: {
        createdAt: 'desc',
      },
    })) as PaymentRecord | null;

    if (!payment) {
      this.logger.warn(`payment_webhook_ignored reason=payment_not_found reference=${reference}`);
      return { ok: false };
    }

    const successful = ['SUCCESSFUL', 'PAID', 'SUCCESS'].includes(status);
    const failed = ['FAILED', 'REJECTED', 'TIMEOUT'].includes(status);
    const nextPaymentStatus = successful
      ? 'PAID'
      : failed
        ? 'FAILED'
        : payment.status === 'PENDING'
          ? 'INITIATED'
          : payment.status;

    if (payment.status === 'PAID' && nextPaymentStatus !== 'PAID') {
      this.logger.warn(
        `payment_webhook_ignored reason=terminal_paid reference=${reference} status=${status}`,
      );
      return { ok: true, ignored: true };
    }

    await this.database.payment.update({
      where: { id: payment.id },
      data: {
        status: nextPaymentStatus,
        transactionId,
        rawResponse: payload as Prisma.InputJsonValue,
      },
    });

    await this.database.order.update({
      where: { id: payment.orderId },
      data: {
        status:
          nextPaymentStatus === 'PAID'
            ? 'PAID'
            : nextPaymentStatus === 'FAILED'
              ? 'PAYMENT_FAILED'
              : 'PENDING_PAYMENT',
      },
    });

    this.logger.log(
      `payment_webhook_processed reference=${reference} status=${nextPaymentStatus}`,
    );

    return { ok: true };
  }
}
