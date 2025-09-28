import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiParam,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { UserRole } from '../../types';

@ApiTags('orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new order' })
    @ApiResponse({ status: 201, description: 'Order created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    async create(
        @Body() createOrderDto: CreateOrderDto,
        @CurrentUser() user: any,
    ) {
        const order = await this.ordersService.create(createOrderDto, user.id);
        return {
            message: 'Order created successfully',
            order,
        };
    }

    @Post('from-cart')
    @ApiOperation({ summary: 'Create order from cart' })
    @ApiResponse({ status: 201, description: 'Order created from cart successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    async createFromCart(
        @Body() shippingAddress: any,
        @CurrentUser() user: any,
    ) {
        const order = await this.ordersService.createFromCart(user.id, shippingAddress);
        return {
            message: 'Order created from cart successfully',
            order,
        };
    }

    @Get()
    @ApiOperation({ summary: 'Get all orders' })
    @ApiResponse({ status: 200, description: 'Orders retrieved successfully' })
    async findAll(@CurrentUser() user: any) {
        const orders = await this.ordersService.findAll(user.id, user.role);
        return {
            message: 'Orders retrieved successfully',
            orders,
        };
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get order by ID' })
    @ApiParam({ name: 'id', description: 'Order ID' })
    @ApiResponse({ status: 200, description: 'Order retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Order not found' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    async findOne(
        @Param('id', ParseObjectIdPipe) id: string,
        @CurrentUser() user: any,
    ) {
        const order = await this.ordersService.findOne(id, user.id, user.role);
        return {
            message: 'Order retrieved successfully',
            order,
        };
    }

    @Get('number/:orderNumber')
    @ApiOperation({ summary: 'Get order by order number' })
    @ApiParam({ name: 'orderNumber', description: 'Order number' })
    @ApiResponse({ status: 200, description: 'Order retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Order not found' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    async findByOrderNumber(
        @Param('orderNumber') orderNumber: string,
        @CurrentUser() user: any,
    ) {
        const order = await this.ordersService.findByOrderNumber(orderNumber, user.id, user.role);
        return {
            message: 'Order retrieved successfully',
            order,
        };
    }

    @Patch(':id')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.SELLER)
    @ApiOperation({ summary: 'Update order (Admin/Seller only)' })
    @ApiParam({ name: 'id', description: 'Order ID' })
    @ApiResponse({ status: 200, description: 'Order updated successfully' })
    @ApiResponse({ status: 404, description: 'Order not found' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    async update(
        @Param('id', ParseObjectIdPipe) id: string,
        @Body() updateOrderDto: UpdateOrderDto,
        @CurrentUser() user: any,
    ) {
        const order = await this.ordersService.update(id, updateOrderDto, user.id, user.role);
        return {
            message: 'Order updated successfully',
            order,
        };
    }

    @Patch(':id/cancel')
    @ApiOperation({ summary: 'Cancel order' })
    @ApiParam({ name: 'id', description: 'Order ID' })
    @ApiResponse({ status: 200, description: 'Order cancelled successfully' })
    @ApiResponse({ status: 404, description: 'Order not found' })
    @ApiResponse({ status: 400, description: 'Order cannot be cancelled' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    async cancel(
        @Param('id', ParseObjectIdPipe) id: string,
        @Body('cancellationReason') cancellationReason: string,
        @CurrentUser() user: any,
    ) {
        const order = await this.ordersService.cancel(id, cancellationReason, user.id, user.role);
        return {
            message: 'Order cancelled successfully',
            order,
        };
    }
}
