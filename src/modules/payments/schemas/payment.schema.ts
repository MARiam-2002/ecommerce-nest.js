import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { PaymentStatus, PaymentMethod } from '../../../types';

export type PaymentDocument = Payment & Document;

@Schema({ timestamps: true })
export class Payment {
    @Prop({ required: true, unique: true })
    paymentId: string;

    @Prop({ type: Types.ObjectId, ref: 'Order', required: true })
    order: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    customer: Types.ObjectId;

    @Prop({ required: true })
    amount: number;

    @Prop({ type: String, enum: PaymentMethod, required: true })
    method: PaymentMethod;

    @Prop({ type: String, enum: PaymentStatus, default: PaymentStatus.PENDING })
    status: PaymentStatus;

    @Prop({ type: String })
    transactionId?: string;

    @Prop({ type: Object })
    gatewayResponse?: any;

    @Prop({ type: String })
    failureReason?: string;

    @Prop({ type: Date })
    processedAt?: Date;

    @Prop({ type: Date })
    refundedAt?: Date;

    @Prop({ type: Number })
    refundAmount?: number;

    @Prop({ type: String })
    refundReason?: string;

    @Prop({ type: Object })
    metadata?: Record<string, any>;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
