import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional, IsEnum, IsBoolean } from 'class-validator';
import { UserRole } from '../../../types';

export class CreateUserDto {
  @ApiProperty({
    example: 'ahmed.mohamed@example.com',
    description: 'User email address - البريد الإلكتروني للمستخدم',
    format: 'email'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'SecurePass123!',
    description: 'User password - كلمة مرور المستخدم (6 أحرف على الأقل)',
    minLength: 6,
    type: 'string',
    format: 'password'
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({
    example: 'أحمد',
    description: 'User first name - الاسم الأول للمستخدم'
  })
  @IsString()
  firstName: string;

  @ApiProperty({
    example: 'محمد',
    description: 'User last name - الاسم الأخير للمستخدم'
  })
  @IsString()
  lastName: string;

  @ApiProperty({
    example: '+966501234567',
    description: 'User phone number - رقم الهاتف (اختياري)',
    required: false
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.USER,
    description: 'User role - دور المستخدم في النظام',
    enumName: 'UserRole',
    required: false
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiProperty({
    example: true,
    description: 'User active status - حالة تفعيل الحساب',
    required: false
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
