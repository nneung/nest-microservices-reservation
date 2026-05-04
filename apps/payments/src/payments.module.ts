import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import Joi from 'joi';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  LoggerModule,
  NOTIFICATION_PACKAGE_NAME,
  NOTIFICATIONS_SERVICE,
} from '@app/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { cwd } from 'process';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        MONGODB_URI: Joi.string().uri().required(),
        HTTP_PORT: Joi.number().default(3005),
        TCP_PORT: Joi.number().default(3006),
        STRIPE_SECRET_KEY: Joi.string().required(),
        NOTIFICATIONS_HOST: Joi.string().default('notifications'),
        NOTIFICATIONS_PORT: Joi.number().default(4003),
      }),
    }),
    LoggerModule,
    ClientsModule.registerAsync([
      {
        name: NOTIFICATIONS_SERVICE,
        useFactory: (configService: ConfigService) => ({
          transport: Transport.GRPC,
          options: {
            package: NOTIFICATION_PACKAGE_NAME,
            protoPath: join(cwd(), 'proto/notification.proto'),
            url: configService.getOrThrow<string>('NOTIFICATIONS_GRPC_URL'),
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
