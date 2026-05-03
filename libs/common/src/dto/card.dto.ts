import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CardDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  cvc?: string;

  @IsOptional()
  @IsNumber()
  exp_month?: number;

  @IsOptional()
  @IsNumber()
  exp_year?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  number?: string;

  @IsOptional()
  @IsString()
  token?: string;
}
