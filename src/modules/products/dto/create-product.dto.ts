import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsBoolean, IsArray, IsMongoId, Min, IsObject } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ 
    example: 'آيفون 15 برو', 
    description: 'Product name - اسم المنتج'
  })
  @IsString()
  name: string;

  @ApiProperty({ 
    example: 'هاتف آيفون 15 برو الجديد مع أحدث التقنيات والميزات المتقدمة', 
    description: 'Product description - وصف المنتج',
    required: false 
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ 
    example: 3999.99, 
    description: 'Product price - سعر المنتج (ريال سعودي)',
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 1099.99, description: 'Compare price', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  comparePrice?: number;

  @ApiProperty({ example: 100, description: 'Stock quantity', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @ApiProperty({ example: 0, description: 'Sold quantity', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sold?: number;

  @ApiProperty({ example: ['https://example.com/image1.jpg'], description: 'Product images', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Category ID' })
  @IsMongoId()
  category: string;

  @ApiProperty({ example: true, description: 'Product active status', required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ example: false, description: 'Featured product', required: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({ example: 'IPHONE15PRO-001', description: 'Product SKU', required: false })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiProperty({ example: 0.5, description: 'Product weight in kg', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;

  @ApiProperty({ example: { length: 10, width: 5, height: 2 }, description: 'Product dimensions', required: false })
  @IsOptional()
  @IsObject()
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };

  @ApiProperty({ example: ['smartphone', 'apple', 'mobile'], description: 'Product tags', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ example: 'iphone-15-pro', description: 'Product slug', required: false })
  @IsOptional()
  @IsString()
  slug?: string;
}
