import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { ProcessPaymentDto } from './dto/process-payment.dto';
import { RefundPaymentDto } from './dto/refund-payment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { UserRole } from '../../types';

@ApiTags('payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new payment' })
  @ApiResponse({ status: 201, description: 'Payment created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createPaymentDto: CreatePaymentDto,
    @CurrentUser() user: any,
  ) {
    const payment = await this.paymentsService.create(createPaymentDto, user.id);
    return {
      message: 'Payment created successfully',
      payment,
    };
  }

  @Post('process')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Process payment (Admin only)' })
  @ApiResponse({ status: 200, description: 'Payment processed successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async processPayment(@Body() processPaymentDto: ProcessPaymentDto) {
    const payment = await this.paymentsService.processPayment(processPaymentDto);
    return {
      message: 'Payment processed successfully',
      payment,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all payments' })
  @ApiResponse({ status: 200, description: 'Payments retrieved successfully' })
  async findAll(@CurrentUser() user: any) {
    const payments = await this.paymentsService.findAll(user.id, user.role);
    return {
      message: 'Payments retrieved successfully',
      payments,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment by ID' })
  @ApiParam({ name: 'id', description: 'Payment ID' })
  @ApiResponse({ status: 200, description: 'Payment retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: any,
  ) {
    const payment = await this.paymentsService.findOne(id, user.id, user.role);
    return {
      message: 'Payment retrieved successfully',
      payment,
    };
  }

  @Get('payment-id/:paymentId')
  @ApiOperation({ summary: 'Get payment by payment ID' })
  @ApiParam({ name: 'paymentId', description: 'Payment ID' })
  @ApiResponse({ status: 200, description: 'Payment retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async findByPaymentId(
    @Param('paymentId') paymentId: string,
    @CurrentUser() user: any,
  ) {
    const payment = await this.paymentsService.findByPaymentId(paymentId, user.id, user.role);
    return {
      message: 'Payment retrieved successfully',
      payment,
    };
  }

  @Patch(':paymentId/refund')
  @ApiOperation({ summary: 'Refund payment' })
  @ApiParam({ name: 'paymentId', description: 'Payment ID' })
  @ApiResponse({ status: 200, description: 'Payment refunded successfully' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async refundPayment(
    @Param('paymentId') paymentId: string,
    @Body() refundDto: RefundPaymentDto,
    @CurrentUser() user: any,
  ) {
    const payment = await this.paymentsService.refundPayment(paymentId, refundDto, user.id, user.role);
    return {
      message: 'Payment refunded successfully',
      payment,
    };
  }
}
