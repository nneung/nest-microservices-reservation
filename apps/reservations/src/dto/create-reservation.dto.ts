import { Type } from 'class-transformer';
import {
  IsDate,
  IsDefined,
  IsNotEmptyObject,
  ValidateNested,
} from 'class-validator';
import { CreateChargeDto } from '@app/common';
import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateReservationDto {
  @IsDate()
  @Type(() => Date)
  @Field(() => Date)
  startDate!: Date;

  @IsDate()
  @Type(() => Date)
  @Field(() => Date)
  endDate!: Date;

  @IsDefined()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => CreateChargeDto)
  @Field(() => CreateChargeDto)
  charge!: CreateChargeDto;
}
