import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNumber, IsEnum, IsOptional, IsObject, Min } from 'class-validator';
import { PaymentMethod } from '../../../types';

export class CreatePaymentDto {
    @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Order ID' })
    @IsMongoId()
    order: string;

    @ApiProperty({ example: 199.99, description: 'Payment amount' })
    @IsNumber()
    @Min(0.01)
    amount: number;

    @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.CREDIT_CARD, description: 'Payment method' })
    @IsEnum(PaymentMethod)
    method: PaymentMethod;

    @ApiProperty({ example: { cardNumber: '****1234' }, description: 'Payment metadata', required: false })
    @IsOptional()
    @IsObject()
    metadata?: Record<string, any>;
}
