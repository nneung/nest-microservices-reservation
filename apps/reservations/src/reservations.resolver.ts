import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ReservationDocument } from './models/reservation.schema';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { CurrentUser, JwtAuthGuard, UserDto } from '@app/common';

@Resolver(() => ReservationDocument)
@UseGuards(JwtAuthGuard)
export class ReservationsResolver {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Mutation(() => ReservationDocument, { name: 'createReservation' })
  create(
    @Args('createReservationDto') createReservationDto: CreateReservationDto,
    @CurrentUser() user: UserDto,
  ) {
    return this.reservationsService.create(createReservationDto, user);
  }

  @Query(() => [ReservationDocument], { name: 'reservations' })
  findAll() {
    return this.reservationsService.findAll();
  }

  @Query(() => ReservationDocument, { name: 'reservation' })
  findOne(@Args('id') id: string) {
    return this.reservationsService.findOne(id);
  }

  @Mutation(() => ReservationDocument, { name: 'updateReservation' })
  update(
    @Args('id') id: string,
    @Args('updateReservationDto') updateReservationDto: CreateReservationDto,
  ) {
    return this.reservationsService.update(id, updateReservationDto);
  }

  @Mutation(() => ReservationDocument, { name: 'removeReservation' })
  removeReservation(@Args('id') id: string) {
    return this.reservationsService.remove(id);
  }
}
