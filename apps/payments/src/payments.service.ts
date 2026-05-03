import { CreateChargeDto } from '../../../libs/common/src/dto/create-charge.dto';
import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import { Stripe as StripeType } from 'stripe';
import Stripe from 'stripe';

@Injectable()
export class PaymentsService {
  private readonly stripe: StripeType;

  constructor(private readonly configService: ConfigService) {
    this.stripe = new Stripe(
      this.configService.get<string>('STRIPE_SECRET_KEY')!,
    );
  }
  async createCharge(createChargeDto: CreateChargeDto) {
    const { card } = createChargeDto;
    const cardParam = card.token
      ? { token: card.token }
      : {
          number: card.number,
          exp_month: card.exp_month,
          exp_year: card.exp_year,
          cvc: card.cvc,
        };
    const paymentMethod = await this.stripe.paymentMethods.create({
      type: 'card',
      card: cardParam,
    });

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: createChargeDto.amount * 100, // Stripe ใช้หน่วยเป็น cents (เช่น 10 USD = 1000)
      currency: 'usd',
      payment_method: paymentMethod.id,
      confirm: true,
      // สำหรับ SDK รุ่นใหม่ ต้องระบุ automatic_payment_methods
      // หรือระบุ payment_method_types ให้ชัดเจน
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never', // กรณีที่เป็น Server-side integration แบบไม่ต้อง redirect
      },
      // หากบัตรต้องทำ 3D Secure (OTP) ต้องใส่ return_url ด้วย
      // return_url: 'https://your-website.com/success',
    });
    return paymentIntent;
  }
}
