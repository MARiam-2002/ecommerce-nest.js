import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsObject } from 'class-validator';

export class ProcessPaymentDto {
  @ApiProperty({ example: 'PAY_123456789', description: 'Payment ID' })
  @IsString()
  paymentId: string;

  @ApiProperty({ example: 'txn_123456789', description: 'Transaction ID from payment gateway', required: false })
  @IsOptional()
  @IsString()
  transactionId?: string;

  @ApiProperty({ example: { status: 'success', gateway_transaction_id: 'txn_123' }, description: 'Gateway response', required: false })
  @IsOptional()
  @IsObject()
  gatewayResponse?: any;
}
