import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum PaymentProviderInput {
  MTN_MOMO = 'MTN_MOMO',
  AIRTEL_MONEY = 'AIRTEL_MONEY',
}

export class InitiatePaymentDto {
  @IsString()
  orderId!: string;

  @IsEnum(PaymentProviderInput)
  provider!: PaymentProviderInput;

  @IsOptional()
  @IsString()
  msisdn?: string;
}
