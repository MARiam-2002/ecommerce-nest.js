import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment, PaymentDocument } from './schemas/payment.schema';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { ProcessPaymentDto } from './dto/process-payment.dto';
import { RefundPaymentDto } from './dto/refund-payment.dto';
import { OrdersService } from '../orders/orders.service';
import { PaymentStatus } from '../../types';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    private ordersService: OrdersService,
  ) {}

  async create(createPaymentDto: CreatePaymentDto, customerId: string): Promise<Payment> {
    const { order: orderId, amount, method, metadata } = createPaymentDto;

    // Verify order exists and belongs to customer
    const order = await this.ordersService.findOne(orderId, customerId, 'user');
    
    if (order.status !== 'pending') {
      throw new BadRequestException('Order is not in pending status');
    }

    if (order.total !== amount) {
      throw new BadRequestException('Payment amount does not match order total');
    }

    // Check if payment already exists for this order
    const existingPayment = await this.paymentModel.findOne({ order: new Types.ObjectId(orderId) });
    if (existingPayment) {
      throw new BadRequestException('Payment already exists for this order');
    }

    // Generate payment ID
    const paymentId = this.generatePaymentId();

    const payment = new this.paymentModel({
      paymentId,
      order: new Types.ObjectId(orderId),
      customer: new Types.ObjectId(customerId),
      amount,
      method,
      metadata,
    });

    return payment.save();
  }

  async findAll(customerId: string, userRole: string): Promise<Payment[]> {
    const filter: any = {};
    
    if (userRole !== 'admin') {
      filter.customer = new Types.ObjectId(customerId);
    }

    return this.paymentModel
      .find(filter)
      .populate('order')
      .populate('customer', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string, customerId: string, userRole: string): Promise<Payment> {
    const payment = await this.paymentModel
      .findById(id)
      .populate('order')
      .populate('customer', 'firstName lastName email')
      .exec();

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Check if user can access this payment
    if (userRole !== 'admin' && payment.customer.toString() !== customerId) {
      throw new ForbiddenException('You can only view your own payments');
    }

    return payment;
  }

  async findByPaymentId(paymentId: string, customerId: string, userRole: string): Promise<Payment> {
    const payment = await this.paymentModel
      .findOne({ paymentId })
      .populate('order')
      .populate('customer', 'firstName lastName email')
      .exec();

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Check if user can access this payment
    if (userRole !== 'admin' && payment.customer.toString() !== customerId) {
      throw new ForbiddenException('You can only view your own payments');
    }

    return payment;
  }

  async processPayment(processPaymentDto: ProcessPaymentDto): Promise<Payment> {
    const { paymentId, transactionId, gatewayResponse } = processPaymentDto;

    const payment = await this.paymentModel.findOne({ paymentId }).exec();
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException('Payment is not in pending status');
    }

    // Simulate payment processing
    const isSuccessful = this.simulatePaymentProcessing(payment.method);

    if (isSuccessful) {
      payment.status = PaymentStatus.COMPLETED;
      payment.transactionId = transactionId || this.generateTransactionId();
      payment.gatewayResponse = gatewayResponse || { status: 'success' };
      payment.processedAt = new Date();

      // Update order payment status
      await this.ordersService.update(
        payment.order.toString(),
        { paymentStatus: PaymentStatus.COMPLETED },
        payment.customer.toString(),
        'admin'
      );
    } else {
      payment.status = PaymentStatus.FAILED;
      payment.failureReason = 'Payment processing failed';
      payment.gatewayResponse = gatewayResponse || { status: 'failed' };
    }

    return payment.save();
  }

  async refundPayment(paymentId: string, refundDto: RefundPaymentDto, userId: string, userRole: string): Promise<Payment> {
    const payment = await this.paymentModel.findOne({ paymentId }).exec();
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Check permissions
    if (userRole !== 'admin' && payment.customer.toString() !== userId) {
      throw new ForbiddenException('You can only refund your own payments');
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new BadRequestException('Only completed payments can be refunded');
    }

    if (payment.refundedAt) {
      throw new BadRequestException('Payment has already been refunded');
    }

    const refundAmount = refundDto.amount || payment.amount;

    if (refundAmount > payment.amount) {
      throw new BadRequestException('Refund amount cannot exceed payment amount');
    }

    payment.refundedAt = new Date();
    payment.refundAmount = refundAmount;
    payment.refundReason = refundDto.reason;

    // Update order status if full refund
    if (refundAmount === payment.amount) {
      await this.ordersService.update(
        payment.order.toString(),
        { paymentStatus: PaymentStatus.REFUNDED },
        payment.customer.toString(),
        'admin'
      );
    }

    return payment.save();
  }

  private simulatePaymentProcessing(method: string): boolean {
    // Simulate payment processing - in real implementation, this would integrate with payment gateways
    // For demo purposes, we'll randomly succeed/fail based on method
    const successRates = {
      'credit_card': 0.9,
      'debit_card': 0.95,
      'paypal': 0.85,
      'bank_transfer': 0.8,
      'cash_on_delivery': 1.0,
    };

    const successRate = successRates[method] || 0.8;
    return Math.random() < successRate;
  }

  private generatePaymentId(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `PAY-${timestamp}-${random}`;
  }

  private generateTransactionId(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `TXN-${timestamp}-${random}`;
  }
}
