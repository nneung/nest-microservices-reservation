import { Inject, Injectable } from '@nestjs/common';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ReservationsRepository } from './reservations.repository';
import { PAYMENTS_SERVICE, User } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { map } from 'rxjs/internal/operators/map';
import { Reservation } from './models/reservation.entity';

@Injectable()
export class ReservationsService {
  constructor(
    private readonly reservationsRepository: ReservationsRepository,
    @Inject(PAYMENTS_SERVICE) private readonly paymentsClient: ClientProxy,
  ) {}

  create(
    createReservationDto: CreateReservationDto,
    { id: userId, email: userEmail }: User,
  ) {
    return this.paymentsClient
      .send('create_charge', {
        ...createReservationDto.charge,
        email: userEmail,
      })
      .pipe(
        map((res) => {
          const reservation = new Reservation({
            ...createReservationDto,
            timestamp: new Date(),
            userId: userId,
            invoiceId: res.id,
          });

          return this.reservationsRepository.create(reservation);
        }),
      );
  }

  findAll() {
    return this.reservationsRepository.find({});
  }

  findOne(id: number) {
    return this.reservationsRepository.findOneById(id);
  }

  update(id: number, updateReservationDto: UpdateReservationDto) {
    const reservation = new Reservation({
      ...updateReservationDto,
      timestamp: new Date(),
      userId: id,
    });

    return this.reservationsRepository.findOneAndUpdate({ id }, reservation);
  }

  remove(id: number) {
    return this.reservationsRepository.findOneAndDelete({
      id,
    });
  }
}
