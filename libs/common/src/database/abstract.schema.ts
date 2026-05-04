import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema()
@ObjectType({ isAbstract: true })
export abstract class AbstractDocument {
  @Prop({ type: Types.ObjectId, auto: true })
  @Field(() => String)
  _id!: Types.ObjectId;
}
