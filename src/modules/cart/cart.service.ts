import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cart, CartDocument } from './schemas/cart.schema';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { ProductsService } from '../products/products.service';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<CartDocument>,
    private productsService: ProductsService,
  ) { }

  async getCart(userId: string): Promise<Cart> {
    let cart = await this.cartModel
      .findOne({ user: new Types.ObjectId(userId) })
      .populate('items.product')
      .exec();

    if (!cart) {
      cart = new this.cartModel({
        user: new Types.ObjectId(userId),
        items: [],
      });
      await this.cartModel.findByIdAndUpdate((cart as any)._id, cart);
    }

    await this.calculateTotals(cart);
    return cart;
  }

  async addToCart(userId: string, addToCartDto: AddToCartDto): Promise<Cart> {
    const { product: productId, quantity, variant } = addToCartDto;

    // Check if product exists and is available
    const product = await this.productsService.findOne(productId);
    if (!product.isActive) {
      throw new BadRequestException('Product is not available');
    }

    if (product.stock < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    let cart = await this.cartModel.findOne({ user: new Types.ObjectId(userId) });

    if (!cart) {
      cart = new this.cartModel({
        user: new Types.ObjectId(userId),
        items: [],
      });
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        JSON.stringify(item.variant) === JSON.stringify(variant)
    );

    if (existingItemIndex > -1) {
      // Update existing item quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        product: new Types.ObjectId(productId),
        quantity,
        variant,
      });
    }

    await this.cartModel.findByIdAndUpdate((cart as any)._id, cart);
    await this.calculateTotals(cart);

    return this.cartModel
      .findById(cart._id)
      .populate('items.product')
      .exec();
  }

  async updateCartItem(
    userId: string,
    itemId: string,
    updateCartItemDto: UpdateCartItemDto,
  ): Promise<Cart> {
    const cart = await this.cartModel.findOne({ user: new Types.ObjectId(userId) });
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const itemIndex = cart.items.findIndex(
      (item, index) => index.toString() === itemId
    );

    if (itemIndex === -1) {
      throw new NotFoundException('Cart item not found');
    }

    const { quantity } = updateCartItemDto;
    const product = await this.productsService.findOne(cart.items[itemIndex].product.toString());

    if (product.stock < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    cart.items[itemIndex].quantity = quantity;
    await this.cartModel.findByIdAndUpdate((cart as any)._id, cart);
    await this.calculateTotals(cart);

    return this.cartModel
      .findById(cart._id)
      .populate('items.product')
      .exec();
  }

  async removeFromCart(userId: string, itemId: string): Promise<Cart> {
    const cart = await this.cartModel.findOne({ user: new Types.ObjectId(userId) });
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const itemIndex = cart.items.findIndex(
      (item, index) => index.toString() === itemId
    );

    if (itemIndex === -1) {
      throw new NotFoundException('Cart item not found');
    }

    cart.items.splice(itemIndex, 1);
    await this.cartModel.findByIdAndUpdate((cart as any)._id, cart);
    await this.calculateTotals(cart);

    return this.cartModel
      .findById(cart._id)
      .populate('items.product')
      .exec();
  }

  async clearCart(userId: string): Promise<Cart> {
    const cart = await this.cartModel.findOne({ user: new Types.ObjectId(userId) });
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    cart.items = [];
    await this.cartModel.findByIdAndUpdate((cart as any)._id, cart);
    await this.calculateTotals(cart);

    return cart;
  }

  private async calculateTotals(cart: Cart): Promise<void> {
    let totalItems = 0;
    let totalPrice = 0;
    let totalDiscount = 0;

    for (const item of cart.items) {
      const product = await this.productsService.findOne(item.product.toString());

      totalItems += item.quantity;
      totalPrice += product.price * item.quantity;

      if (product.comparePrice && product.comparePrice > product.price) {
        totalDiscount += (product.comparePrice - product.price) * item.quantity;
      }
    }

    cart.totalItems = totalItems;
    cart.totalPrice = totalPrice;
    cart.totalDiscount = totalDiscount;
    cart.finalTotal = totalPrice - totalDiscount + cart.shippingCost;

    await this.cartModel.findByIdAndUpdate((cart as any)._id, cart);
  }
}
