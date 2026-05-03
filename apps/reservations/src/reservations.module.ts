import { Module } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { ReservationsController } from './reservations.controller';
import { DatabaseModule, LoggerModule } from '@app/common';
import { ReservationsRepository } from './reservations.repository';
import { Reservation } from './models/reservation.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Joi from 'joi';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AUTH_SERVICE, PAYMENTS_SERVICE } from '@app/common/constants/services';

@Module({
  imports: [
    DatabaseModule,
    DatabaseModule.forFeature([Reservation]),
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
        MYSQL_HOST: Joi.string().default('mysql'),
        MYSQL_PORT: Joi.number().default(3306),
        MYSQL_DATABASE: Joi.string().default('sleepr'),
        MYSQL_ROOT_PASSWORD: Joi.string().default('123456'),
        MYSQL_USER: Joi.string().default('sleepr'),
        MYSQL_PASSWORD: Joi.string().default('123456'),
        MYSQL_SYNCHRONIZE: Joi.string().default('false'),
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
  providers: [ReservationsService, ReservationsRepository],
})
export class ReservationsModule {}
