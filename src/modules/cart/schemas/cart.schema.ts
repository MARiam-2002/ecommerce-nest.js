import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CartDocument = Cart & Document;

@Schema({ timestamps: true })
export class CartItem {
    @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
    product: Types.ObjectId;

    @Prop({ required: true, min: 1 })
    quantity: number;

    @Prop({ type: Object })
    variant?: {
        name: string;
        option: string;
    };
}

@Schema({ timestamps: true })
export class Cart {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
    user: Types.ObjectId;

    @Prop({ type: [CartItem], default: [] })
    items: CartItem[];

    @Prop({ default: 0 })
    totalItems: number;

    @Prop({ default: 0 })
    totalPrice: number;

    @Prop({ default: 0 })
    totalDiscount: number;

    @Prop({ default: 0 })
    shippingCost: number;

    @Prop({ default: 0 })
    finalTotal: number;
}

export const CartItemSchema = SchemaFactory.createForClass(CartItem);
export const CartSchema = SchemaFactory.createForClass(Cart);
