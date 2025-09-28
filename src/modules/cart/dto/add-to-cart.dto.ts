import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNumber, Min, IsOptional, IsObject } from 'class-validator';

export class AddToCartDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Product ID' })
  @IsMongoId()
  product: string;

  @ApiProperty({ example: 2, description: 'Quantity to add' })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ 
    example: { name: 'Color', option: 'Red' }, 
    description: 'Product variant', 
    required: false 
  })
  @IsOptional()
  @IsObject()
  variant?: {
    name: string;
    option: string;
  };
}
