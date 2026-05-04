import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { CardMessage } from '../types';

export class CardDto implements CardMessage {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  cvc!: string;

  @IsOptional()
  @IsNumber()
  expMonth!: number;

  @IsOptional()
  @IsNumber()
  expYear!: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  number?: string;

  @IsOptional()
  @IsString()
  token!: string;
}
