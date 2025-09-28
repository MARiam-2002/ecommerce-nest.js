import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsDateString } from 'class-validator';
import { OrderStatus, PaymentStatus } from '../../../types';

export class UpdateOrderDto {
    @ApiProperty({ enum: OrderStatus, example: OrderStatus.CONFIRMED, description: 'Order status', required: false })
    @IsOptional()
    @IsEnum(OrderStatus)
    status?: OrderStatus;

    @ApiProperty({ enum: PaymentStatus, example: PaymentStatus.COMPLETED, description: 'Payment status', required: false })
    @IsOptional()
    @IsEnum(PaymentStatus)
    paymentStatus?: PaymentStatus;

    @ApiProperty({ example: 'TRK123456789', description: 'Tracking number', required: false })
    @IsOptional()
    @IsString()
    trackingNumber?: string;

    @ApiProperty({ example: '2024-01-15T10:00:00Z', description: 'Shipped date', required: false })
    @IsOptional()
    @IsDateString()
    shippedAt?: string;

    @ApiProperty({ example: '2024-01-20T15:00:00Z', description: 'Delivered date', required: false })
    @IsOptional()
    @IsDateString()
    deliveredAt?: string;

    @ApiProperty({ example: 'Customer requested cancellation', description: 'Cancellation reason', required: false })
    @IsOptional()
    @IsString()
    cancellationReason?: string;
}
