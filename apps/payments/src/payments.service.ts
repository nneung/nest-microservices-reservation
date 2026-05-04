import { ConfigService } from '@nestjs/config';
import { Inject, Injectable } from '@nestjs/common';
import { Stripe as StripeType } from 'stripe';
import Stripe from 'stripe';
import {
  NOTIFICATION_SERVICE_NAME,
  NOTIFICATIONS_SERVICE,
  NotificationServiceClient,
} from '@app/common';
import { type ClientGrpc } from '@nestjs/microservices';
import { PaymentCreateChargeDto } from './dto/payment-create-charge.dto';
import { OnModuleInit } from '@nestjs/common';

@Injectable()
export class PaymentsService implements OnModuleInit {
  private readonly stripe: StripeType;
  private notificationService!: NotificationServiceClient;

  constructor(
    private readonly configService: ConfigService,
    @Inject(NOTIFICATIONS_SERVICE)
    private readonly client: ClientGrpc,
  ) {
    this.stripe = new Stripe(
      this.configService.get<string>('STRIPE_SECRET_KEY')!,
    );
  }

  onModuleInit() {
    this.notificationService =
      this.client.getService<NotificationServiceClient>(
        NOTIFICATION_SERVICE_NAME,
      );
  }

  async createCharge({ card, amount, email }: PaymentCreateChargeDto) {
    const cardParam = card.token
      ? { token: card.token }
      : {
          number: card.number,
          exp_month: card.expMonth,
          exp_year: card.expYear,
          cvc: card.cvc,
        };
    const paymentMethod = await this.stripe.paymentMethods.create({
      type: 'card',
      card: cardParam,
    });

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: amount * 100, // Stripe ใช้หน่วยเป็น cents (เช่น 10 USD = 1000)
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

    this.notificationService.sendNotification({
      to: email,
      text: 'Payment Successful',
    });

    return paymentIntent;
  }
}
