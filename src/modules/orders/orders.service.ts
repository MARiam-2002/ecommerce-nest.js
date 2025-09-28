import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ProductsService } from '../products/products.service';
import { CartService } from '../cart/cart.service';
import { OrderStatus, PaymentStatus } from '../../types';

@Injectable()
export class OrdersService {
    constructor(
        @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
        private productsService: ProductsService,
        private cartService: CartService,
    ) { }

    async create(createOrderDto: CreateOrderDto, customerId: string): Promise<Order> {
        const { items, ...orderData } = createOrderDto;

        // Validate products and stock
        for (const item of items) {
            const product = await this.productsService.findOne(item.product);
            if (!product.isActive) {
                throw new BadRequestException(`Product ${product.name} is not available`);
            }
            if (product.stock < item.quantity) {
                throw new BadRequestException(`Insufficient stock for product ${product.name}`);
            }
        }

        // Generate order number
        const orderNumber = this.generateOrderNumber();

        const order = new this.orderModel({
            ...orderData,
            orderNumber,
            customer: new Types.ObjectId(customerId),
            items: items.map(item => ({
                ...item,
                product: new Types.ObjectId(item.product),
            })),
        });

        const savedOrder = await order.save();

        // Update product stock
        for (const item of items) {
            await this.productsService.updateStock(item.product, item.quantity);
        }

        return this.orderModel
            .findById(savedOrder._id)
            .populate('customer', 'firstName lastName email')
            .populate('items.product')
            .exec();
    }

    async createFromCart(customerId: string, shippingAddress: any): Promise<Order> {
        const cart = await this.cartService.getCart(customerId);

        if (cart.items.length === 0) {
            throw new BadRequestException('Cart is empty');
        }

        // Validate products and stock
        for (const cartItem of cart.items) {
            const product = await this.productsService.findOne(cartItem.product.toString());
            if (!product.isActive) {
                throw new BadRequestException(`Product ${product.name} is not available`);
            }
            if (product.stock < cartItem.quantity) {
                throw new BadRequestException(`Insufficient stock for product ${product.name}`);
            }
        }

        // Generate order number
        const orderNumber = this.generateOrderNumber();

        const order = new this.orderModel({
            orderNumber,
            customer: new Types.ObjectId(customerId),
            items: cart.items.map(item => ({
                product: item.product,
                quantity: item.quantity,
                price: (item.product as any).price,
                variant: item.variant,
            })),
            shippingAddress,
            subtotal: cart.totalPrice,
            shippingCost: cart.shippingCost,
            discount: cart.totalDiscount,
            total: cart.finalTotal,
        });

        const savedOrder = await order.save();

        // Update product stock
        for (const cartItem of cart.items) {
            await this.productsService.updateStock(cartItem.product.toString(), cartItem.quantity);
        }

        // Clear cart
        await this.cartService.clearCart(customerId);

        return this.orderModel
            .findById(savedOrder._id)
            .populate('customer', 'firstName lastName email')
            .populate('items.product')
            .exec();
    }

    async findAll(userId: string, userRole: string): Promise<Order[]> {
        const filter: any = {};

        if (userRole !== 'admin') {
            filter.customer = new Types.ObjectId(userId);
        }

        return this.orderModel
            .find(filter)
            .populate('customer', 'firstName lastName email')
            .populate('items.product')
            .sort({ createdAt: -1 })
            .exec();
    }

    async findOne(id: string, userId: string, userRole: string): Promise<Order> {
        const order = await this.orderModel
            .findById(id)
            .populate('customer', 'firstName lastName email')
            .populate('items.product')
            .exec();

        if (!order) {
            throw new NotFoundException('Order not found');
        }

        // Check if user can access this order
        if (userRole !== 'admin' && order.customer.toString() !== userId) {
            throw new ForbiddenException('You can only view your own orders');
        }

        return order;
    }

    async findByOrderNumber(orderNumber: string, userId: string, userRole: string): Promise<Order> {
        const order = await this.orderModel
            .findOne({ orderNumber })
            .populate('customer', 'firstName lastName email')
            .populate('items.product')
            .exec();

        if (!order) {
            throw new NotFoundException('Order not found');
        }

        // Check if user can access this order
        if (userRole !== 'admin' && order.customer.toString() !== userId) {
            throw new ForbiddenException('You can only view your own orders');
        }

        return order;
    }

    async update(id: string, updateOrderDto: UpdateOrderDto, userId: string, userRole: string): Promise<Order> {
        const order = await this.orderModel.findById(id).exec();
        if (!order) {
            throw new NotFoundException('Order not found');
        }

        // Check permissions
        if (userRole !== 'admin' && order.customer.toString() !== userId) {
            throw new ForbiddenException('You can only update your own orders');
        }

        // Handle status changes
        if (updateOrderDto.status) {
            await this.handleStatusChange(order, updateOrderDto.status);
        }

        const updatedOrder = await this.orderModel
            .findByIdAndUpdate(id, updateOrderDto, { new: true })
            .populate('customer', 'firstName lastName email')
            .populate('items.product')
            .exec();

        return updatedOrder;
    }

    async cancel(id: string, cancellationReason: string, userId: string, userRole: string): Promise<Order> {
        const order = await this.orderModel.findById(id).exec();
        if (!order) {
            throw new NotFoundException('Order not found');
        }

        // Check permissions
        if (userRole !== 'admin' && order.customer.toString() !== userId) {
            throw new ForbiddenException('You can only cancel your own orders');
        }

        // Check if order can be cancelled
        if (order.status === OrderStatus.DELIVERED || order.status === OrderStatus.CANCELLED) {
            throw new BadRequestException('Order cannot be cancelled');
        }

        // Restore product stock
        for (const item of order.items) {
            const product = await this.productsService.findOne(item.product.toString());
            await this.productsService.update(
                item.product.toString(),
                {
                    stock: product.stock + item.quantity,
                    sold: product.sold - item.quantity,
                },
                'admin',
                'admin'
            );
        }

        order.status = OrderStatus.CANCELLED;
        order.cancelledAt = new Date();
        order.cancellationReason = cancellationReason;

        return order.save();
    }

    private async handleStatusChange(order: Order, newStatus: OrderStatus): Promise<void> {
        switch (newStatus) {
            case OrderStatus.SHIPPED:
                order.shippedAt = new Date();
                break;
            case OrderStatus.DELIVERED:
                order.deliveredAt = new Date();
                break;
            case OrderStatus.CANCELLED:
                order.cancelledAt = new Date();
                // Restore product stock
                for (const item of order.items) {
                    const product = await this.productsService.findOne(item.product.toString());
                    await this.productsService.update(
                        item.product.toString(),
                        {
                            stock: product.stock + item.quantity,
                            sold: product.sold - item.quantity,
                        },
                        'admin',
                        'admin'
                    );
                }
                break;
        }
    }

    private generateOrderNumber(): string {
        const timestamp = Date.now().toString();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `ORD-${timestamp}-${random}`;
    }
}
