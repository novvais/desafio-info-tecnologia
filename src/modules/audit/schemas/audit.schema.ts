import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AuditDocument = Audit & Document;

@Schema({ collection: 'audit_logs' })
export class Audit {
  @Prop({ required: true })
  action: string;

  @Prop({ type: Object, required: true })
  data: Record<string, any>;

  @Prop({ required: true })
  timestamp: string;
}

export const AuditSchema = SchemaFactory.createForClass(Audit);