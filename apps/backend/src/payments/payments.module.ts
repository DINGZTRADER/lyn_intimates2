import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { MobileMoneyProvider } from './mobile-money.provider';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, MobileMoneyProvider],
})
export class PaymentsModule {}
