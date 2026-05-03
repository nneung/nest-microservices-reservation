import { Inject, Injectable } from '@nestjs/common';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ReservationsRepository } from './reservations.repository';
import { Types } from 'mongoose';
import { PAYMENTS_SERVICE } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { map } from 'rxjs/internal/operators/map';

@Injectable()
export class ReservationsService {
  constructor(
    private readonly reservationsRepository: ReservationsRepository,
    @Inject(PAYMENTS_SERVICE) private readonly paymentsClient: ClientProxy,
  ) {}

  create(createReservationDto: CreateReservationDto) {
    return this.paymentsClient
      .send('create_charge', createReservationDto.charge)
      .pipe(
        map(() => {
          return this.reservationsRepository.create({
            ...createReservationDto,
            timestamp: new Date(),
            userId: createReservationDto.userId,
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
