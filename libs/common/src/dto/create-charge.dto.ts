import {
  IsNumber,
  IsDefined,
  IsNotEmptyObject,
  ValidateNested,
} from 'class-validator';
import { CardDto } from './card.dto';
import { Type } from 'class-transformer';
import { CreateChargeRequest } from '../types';

export class CreateChargeDto implements Omit<CreateChargeRequest, 'email'> {
  @IsDefined()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => CardDto)
  card!: CardDto;

  @IsNumber()
  amount!: number;
}
