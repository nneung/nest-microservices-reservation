import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CardDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Field({ nullable: true })
  cvc?: string;

  @IsOptional()
  @IsNumber()
  @Field({ nullable: true })
  exp_month?: number;

  @IsOptional()
  @IsNumber()
  @Field({ nullable: true })
  exp_year?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Field({ nullable: true })
  number?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Field({ nullable: true })
  token?: string;
}
