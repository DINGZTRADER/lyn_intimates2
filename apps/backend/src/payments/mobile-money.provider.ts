import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

type PaymentRequest = {
  amount: number;
  currency: string;
  phone: string;
  externalId: string;
  payerMessage: string;
  payeeNote: string;
};

type PaymentResponse = {
  accepted: boolean;
  status: 'PAID' | 'INITIATED' | 'FAILED';
  providerReference: string;
  transactionId?: string;
  failureReason?: string;
  rawResponse?: unknown;
};

function normalizeUgandanPhone(input: string) {
  const digits = input.replace(/\D/g, '');

  if (digits.startsWith('256')) {
    return digits;
  }

  if (digits.startsWith('0')) {
    return `256${digits.slice(1)}`;
  }

  return digits;
}

@Injectable()
export class MobileMoneyProvider {
  private readonly logger = new Logger(MobileMoneyProvider.name);

  constructor(private readonly configService: ConfigService) {}

  private shouldSimulate() {
    const explicitSimulation =
      this.configService.get<boolean>('PAYMENT_SIMULATION_MODE') === true;
    const hasLiveCreds =
      !!this.configService.get<string>('MTN_MOMO_SUBSCRIPTION_KEY') &&
      !!this.configService.get<string>('MTN_MOMO_API_USER') &&
      !!this.configService.get<string>('MTN_MOMO_API_KEY');

    if (explicitSimulation) {
      return true;
    }

    return this.configService.get<string>('NODE_ENV') !== 'production' && !hasLiveCreds;
  }

  async requestMtnCollection(input: PaymentRequest): Promise<PaymentResponse> {
    const providerReference = crypto.randomUUID();

    if (this.shouldSimulate()) {
      const autoCapture =
        this.configService.get<boolean>('PAYMENT_SIMULATION_AUTO_CAPTURE') === true;

      return {
        accepted: true,
        status: autoCapture ? 'PAID' : 'INITIATED',
        providerReference,
        transactionId: autoCapture ? `SIM-${Date.now()}` : undefined,
        rawResponse: {
          mode: 'simulation',
          autoCapture,
        },
      };
    }

    const subscriptionKey = this.configService.getOrThrow<string>('MTN_MOMO_SUBSCRIPTION_KEY');
    const apiUser = this.configService.getOrThrow<string>('MTN_MOMO_API_USER');
    const apiKey = this.configService.getOrThrow<string>('MTN_MOMO_API_KEY');
    const baseUrl = this.configService.getOrThrow<string>('MTN_MOMO_BASE_URL');
    const targetEnvironment = this.configService.getOrThrow<string>(
      'MTN_MOMO_TARGET_ENVIRONMENT',
    );
    const callbackUrl = this.configService.get<string>('MTN_MOMO_CALLBACK_URL');

    const authHeader = Buffer.from(`${apiUser}:${apiKey}`).toString('base64');
    const tokenEndpoints = ['/collection/oauth2/token/', '/collection/token/'];

    let accessToken = '';
    let tokenRaw: unknown;

    for (const endpoint of tokenEndpoints) {
      try {
        const response = await axios.post(`${baseUrl}${endpoint}`, undefined, {
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Ocp-Apim-Subscription-Key': subscriptionKey,
            'X-Target-Environment': targetEnvironment,
          },
        });

        accessToken = response.data.access_token;
        tokenRaw = response.data;
        break;
      } catch {
        this.logger.warn(`Failed to fetch MTN access token from ${endpoint}`);
      }
    }

    if (!accessToken) {
      return {
        accepted: false,
        status: 'FAILED',
        providerReference,
        failureReason: 'Unable to authenticate with MTN MoMo',
      };
    }

    try {
      const response = await axios.post(
        `${baseUrl}/collection/v1_0/requesttopay`,
        {
          amount: input.amount.toFixed(2),
          currency: input.currency,
          externalId: input.externalId,
          payer: {
            partyIdType: 'MSISDN',
            partyId: normalizeUgandanPhone(input.phone),
          },
          payerMessage: input.payerMessage,
          payeeNote: input.payeeNote,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Ocp-Apim-Subscription-Key': subscriptionKey,
            'X-Reference-Id': providerReference,
            'X-Target-Environment': targetEnvironment,
            'Content-Type': 'application/json',
            ...(callbackUrl ? { 'X-Callback-Url': callbackUrl } : {}),
          },
          validateStatus: (status) => status >= 200 && status < 500,
        },
      );

      if (response.status === 202) {
        return {
          accepted: true,
          status: 'INITIATED',
          providerReference,
          rawResponse: {
            token: tokenRaw,
            request: response.data,
          },
        };
      }

      return {
        accepted: false,
        status: 'FAILED',
        providerReference,
        failureReason: response.data?.message ?? 'MTN request to pay failed',
        rawResponse: response.data,
      };
    } catch (error) {
      return {
        accepted: false,
        status: 'FAILED',
        providerReference,
        failureReason: 'MTN request to pay failed',
        rawResponse: error,
      };
    }
  }

  async requestAirtelCollection(input: PaymentRequest): Promise<PaymentResponse> {
    const structureReady =
      !!this.configService.get<string>('AIRTEL_CLIENT_ID') &&
      !!this.configService.get<string>('AIRTEL_CLIENT_SECRET') &&
      !!this.configService.get<string>('AIRTEL_MERCHANT_ID');

    return {
      accepted: false,
      status: 'FAILED',
      providerReference: crypto.randomUUID(),
      failureReason: structureReady
        ? 'Airtel Money provider wiring is configured but not enabled in this build.'
        : 'Airtel Money credentials are not configured.',
      rawResponse: {
        provider: 'AIRTEL_MONEY',
        amount: input.amount,
        phone: input.phone,
      },
    };
  }
}
