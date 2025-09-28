import { Controller, Post, Body, UseGuards, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { LoginDto } from '../users/dto/login.dto';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) { }

  @Post('register')
  @ApiOperation({ 
    summary: 'Register a new user - تسجيل مستخدم جديد',
    description: 'إنشاء حساب جديد للمستخدم مع التحقق من صحة البيانات'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'User successfully registered - تم تسجيل المستخدم بنجاح',
    schema: {
      example: {
        message: 'User registered successfully',
        user: {
          _id: '507f1f77bcf86cd799439011',
          email: 'ahmed.mohamed@example.com',
          firstName: 'أحمد',
          lastName: 'محمد',
          phone: '+966501234567',
          role: 'CUSTOMER',
          isActive: true,
          createdAt: '2024-01-15T10:00:00.000Z',
          updatedAt: '2024-01-15T10:00:00.000Z'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 409, 
    description: 'User already exists - المستخدم موجود مسبقاً',
    schema: {
      example: {
        statusCode: 409,
        message: 'User with this email already exists',
        error: 'Conflict'
      }
    }
  })
  async register(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    const { password, ...result } = (user as any).toObject();
    return {
      message: 'User registered successfully',
      user: result,
    };
  }

  @Post('login')
  @ApiOperation({ 
    summary: 'Login user - تسجيل الدخول',
    description: 'تسجيل دخول المستخدم والحصول على JWT token للوصول للـ API'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'User successfully logged in - تم تسجيل الدخول بنجاح',
    schema: {
      example: {
        access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        user: {
          _id: '507f1f77bcf86cd799439011',
          email: 'ahmed.mohamed@example.com',
          firstName: 'أحمد',
          lastName: 'محمد',
          role: 'CUSTOMER'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Invalid credentials - بيانات الدخول غير صحيحة',
    schema: {
      example: {
        statusCode: 401,
        message: 'Invalid credentials',
        error: 'Unauthorized'
      }
    }
  })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@CurrentUser() user: any) {
    return {
      message: 'Profile retrieved successfully',
      user,
    };
  }
}
