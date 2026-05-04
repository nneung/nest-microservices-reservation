import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ReservationsRepository } from './reservations.repository';
import { Types } from 'mongoose';
import {
  PAYMENT_SERVICE_NAME,
  PAYMENTS_SERVICE,
  PaymentServiceClient,
  UserDto,
} from '@app/common';
import { type ClientGrpc } from '@nestjs/microservices';
import { map } from 'rxjs/internal/operators/map';

@Injectable()
export class ReservationsService implements OnModuleInit {
  private paymentsService!: PaymentServiceClient;
  constructor(
    private readonly reservationsRepository: ReservationsRepository,
    @Inject(PAYMENTS_SERVICE) private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.paymentsService =
      this.client.getService<PaymentServiceClient>(PAYMENT_SERVICE_NAME);
  }

  create(
    createReservationDto: CreateReservationDto,
    { _id: userId, email: userEmail }: UserDto,
  ) {
    return this.paymentsService
      .createCharge({
        ...createReservationDto.charge,
        email: userEmail,
      })
      .pipe(
        map((res) => {
          return this.reservationsRepository.create({
            ...createReservationDto,
            timestamp: new Date(),
            userId: userId,
            invoiceId: res.id,
          });
        }),
      );
  }

  findAll() {
    return this.reservationsRepository.find({});
  }

  findOne(id: string) {
    return this.reservationsRepository.findOneById(id);
  }

  update(_id: string, updateReservationDto: UpdateReservationDto) {
    return this.reservationsRepository.findOneAndUpdate(
      { _id: new Types.ObjectId(_id) },
      {
        ...updateReservationDto,
        timestamp: new Date(),
      },
    );
  }

  remove(_id: string) {
    return this.reservationsRepository.findOneAndDelete({
      _id: new Types.ObjectId(_id),
    });
  }
}
