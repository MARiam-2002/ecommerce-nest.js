import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ValidateNested, IsString, IsOptional, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentMethod } from '../../../types';

export class CreateOrderItemDto {
    @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Product ID' })
    @IsString()
    product: string;

    @ApiProperty({ example: 2, description: 'Quantity' })
    quantity: number;

    @ApiProperty({ example: 99.99, description: 'Price per unit' })
    price: number;

    @ApiProperty({
        example: { name: 'Color', option: 'Red' },
        description: 'Product variant',
        required: false
    })
    @IsOptional()
    variant?: {
        name: string;
        option: string;
    };
}

export class CreateShippingAddressDto {
    @ApiProperty({ example: 'John', description: 'First name' })
    @IsString()
    firstName: string;

    @ApiProperty({ example: 'Doe', description: 'Last name' })
    @IsString()
    lastName: string;

    @ApiProperty({ example: '123 Main St', description: 'Street address' })
    @IsString()
    street: string;

    @ApiProperty({ example: 'New York', description: 'City' })
    @IsString()
    city: string;

    @ApiProperty({ example: 'NY', description: 'State' })
    @IsString()
    state: string;

    @ApiProperty({ example: '10001', description: 'ZIP code' })
    @IsString()
    zipCode: string;

    @ApiProperty({ example: 'USA', description: 'Country' })
    @IsString()
    country: string;

    @ApiProperty({ example: '+1234567890', description: 'Phone number', required: false })
    @IsOptional()
    @IsString()
    phone?: string;
}

export class CreateOrderDto {
    @ApiProperty({ type: [CreateOrderItemDto], description: 'Order items' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateOrderItemDto)
    items: CreateOrderItemDto[];

    @ApiProperty({ type: CreateShippingAddressDto, description: 'Shipping address' })
    @ValidateNested()
    @Type(() => CreateShippingAddressDto)
    shippingAddress: CreateShippingAddressDto;

    @ApiProperty({ example: 199.98, description: 'Subtotal' })
    subtotal: number;

    @ApiProperty({ example: 19.99, description: 'Tax amount', required: false })
    @IsOptional()
    tax?: number;

    @ApiProperty({ example: 9.99, description: 'Shipping cost', required: false })
    @IsOptional()
    shippingCost?: number;

    @ApiProperty({ example: 10.00, description: 'Discount amount', required: false })
    @IsOptional()
    discount?: number;

    @ApiProperty({ example: 219.96, description: 'Total amount' })
    total: number;

    @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.CREDIT_CARD, description: 'Payment method', required: false })
    @IsOptional()
    @IsEnum(PaymentMethod)
    paymentMethod?: PaymentMethod;

    @ApiProperty({ example: 'Please deliver during business hours', description: 'Order notes', required: false })
    @IsOptional()
    @IsString()
    notes?: string;
}
