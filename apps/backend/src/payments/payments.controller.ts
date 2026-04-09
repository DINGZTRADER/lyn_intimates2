import { Body, Controller, Post } from '@nestjs/common';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate')
  initiate(@Body() body: InitiatePaymentDto) {
    return this.paymentsService.initiate(body);
  }

  @Post('webhooks/mtn-momo')
  handleMtnWebhook(@Body() body: Record<string, unknown>) {
    return this.paymentsService.handleMtnWebhook(body);
  }
}
