import { AbstractDocument } from '@app/common/database/abstract.schema';
import { Schema, SchemaFactory } from '@nestjs/mongoose';
import { Prop } from '@nestjs/mongoose';

@Schema({ versionKey: false })
export class UserDocument extends AbstractDocument {
  @Prop({ required: true })
  email!: string;

  @Prop({ required: true })
  password!: string;

  @Prop({ type: [String], default: [] })
  roles?: string[];
}

export const UserSchema = SchemaFactory.createForClass(UserDocument);
