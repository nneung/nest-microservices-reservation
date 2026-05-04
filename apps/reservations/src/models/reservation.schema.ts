import { AbstractDocument } from '@app/common/database/abstract.schema';
import { Field, ObjectType } from '@nestjs/graphql';
import { Schema, SchemaFactory } from '@nestjs/mongoose';
import { Prop } from '@nestjs/mongoose';

@Schema({ versionKey: false })
@ObjectType()
export class ReservationDocument extends AbstractDocument {
  @Prop({ required: true })
  @Field(() => Date)
  timestamp!: Date;

  @Prop({ required: true })
  @Field(() => Date)
  startDate!: Date;

  @Prop({ required: true })
  @Field(() => Date)
  endDate!: Date;

  @Prop({ required: true })
  @Field()
  userId!: string;

  @Prop({ required: true })
  @Field()
  invoiceId!: string;
}

export const ReservationSchema =
  SchemaFactory.createForClass(ReservationDocument);
