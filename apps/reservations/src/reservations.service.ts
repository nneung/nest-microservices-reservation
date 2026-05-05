import { Inject, Injectable } from '@nestjs/common';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { PAYMENTS_SERVICE, User } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { map } from 'rxjs/internal/operators/map';
import { PrismaService } from './prisma.service';

@Injectable()
export class ReservationsService {
  constructor(
    private readonly prismaService: PrismaService,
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
          const invoiceId: string = res.id || '';
          return this.prismaService.reservation.create({
            data: {
              startDate: createReservationDto.startDate,
              endDate: createReservationDto.endDate,
              timestamp: new Date(),
              userId: userId,
              invoiceId: invoiceId,
            },
          });
        }),
      );
  }

  findAll() {
    return this.prismaService.reservation.findMany();
  }

  findOne(id: number) {
    return this.prismaService.reservation.findUnique({
      where: { id: id },
    });
  }

  update(_id: number, updateReservationDto: UpdateReservationDto) {
    return this.prismaService.reservation.update({
      where: { id: _id },
      data: {
        startDate: updateReservationDto.startDate,
        endDate: updateReservationDto.endDate,
        timestamp: new Date(),
      },
    });
  }

  remove(_id: number) {
    return this.prismaService.reservation.delete({
      where: { id: _id },
    });
  }
}
