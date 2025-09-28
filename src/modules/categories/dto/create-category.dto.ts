import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsNumber, IsMongoId } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Electronics', description: 'Category name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Electronic devices and accessories', description: 'Category description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'https://example.com/category-image.jpg', description: 'Category image URL', required: false })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Parent category ID', required: false })
  @IsOptional()
  @IsMongoId()
  parent?: string;

  @ApiProperty({ example: true, description: 'Category active status', required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ example: 1, description: 'Sort order', required: false })
  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @ApiProperty({ example: 'electronics', description: 'Category slug', required: false })
  @IsOptional()
  @IsString()
  slug?: string;
}
