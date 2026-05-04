import {
  BadRequestException,
  Controller,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentCreateChargeDto } from './dto/payment-create-charge.dto';
import {
  CreateChargeRequest,
  CreateChargeResponse,
  PaymentServiceController,
  PaymentServiceControllerMethods,
} from '@app/common';
import { from, map, Observable } from 'rxjs';

@Controller()
@PaymentServiceControllerMethods()
export class PaymentsController implements PaymentServiceController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @UsePipes(new ValidationPipe({ whitelist: true }))
  createCharge(
    createChargeDto: CreateChargeRequest,
  ): Observable<CreateChargeResponse> {
    if (!createChargeDto.card) {
      throw new BadRequestException('card is required');
    }

    const payload: PaymentCreateChargeDto = {
      ...createChargeDto,
      card: createChargeDto.card,
    };

    return from(this.paymentsService.createCharge(payload)).pipe(
      map((paymentIntent) => ({ id: paymentIntent.id })),
    );
  }
}
