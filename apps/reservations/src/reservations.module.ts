import { Module } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { ReservationsController } from './reservations.controller';
import { LoggerModule } from '@app/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Joi from 'joi';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AUTH_SERVICE, PAYMENTS_SERVICE } from '@app/common/constants/services';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    LoggerModule,
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        HTTP_PORT: Joi.number().default(3003),
        TCP_PORT: Joi.number().default(3004),
        AUTH_HOST: Joi.string().default('auth'),
        AUTH_PORT: Joi.number().default(3002),
        PAYMENTS_HOST: Joi.string().default('payments'),
        PAYMENTS_PORT: Joi.number().default(3006),
        DATABASE_URL: Joi.string().default(
          'postgresql://postgres:password@localhost:5444/reservations',
        ),
      }),
    }),
    ClientsModule.registerAsync([
      {
        name: AUTH_SERVICE,
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('AUTH_HOST') ?? 'auth',
            port: configService.get<number>('AUTH_PORT') ?? 3002,
          },
        }),
        inject: [ConfigService],
      },
      {
        name: PAYMENTS_SERVICE,
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('PAYMENTS_HOST') ?? 'payments',
            port: configService.get<number>('PAYMENTS_PORT') ?? 3006,
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [ReservationsController],
  providers: [ReservationsService, PrismaService],
})
export class ReservationsModule {}
