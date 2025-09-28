import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async create(createProductDto: CreateProductDto, sellerId: string): Promise<Product> {
    const { name, slug } = createProductDto;

    // Check if product with same name exists
    const existingProduct = await this.productModel.findOne({ name });
    if (existingProduct) {
      throw new ConflictException('Product with this name already exists');
    }

    // Generate slug if not provided
    const productSlug = slug || this.generateSlug(name);

    const product = new this.productModel({
      ...createProductDto,
      slug: productSlug,
      seller: new Types.ObjectId(sellerId),
    });

    return product.save();
  }

  async findAll(query: ProductQueryDto): Promise<{ products: Product[]; total: number; page: number; limit: number }> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      category,
      minPrice,
      maxPrice,
      featured,
      active,
    } = query;

    const filter: any = {};

    // Search filter
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    // Category filter
    if (category) {
      filter.category = new Types.ObjectId(category);
    }

    // Price range filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    // Featured filter
    if (featured !== undefined) {
      filter.isFeatured = featured;
    }

    // Active filter
    if (active !== undefined) {
      filter.isActive = active;
    }

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      this.productModel
        .find(filter)
        .populate('category', 'name slug')
        .populate('seller', 'firstName lastName email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.productModel.countDocuments(filter).exec(),
    ]);

    return {
      products,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productModel
      .findById(id)
      .populate('category', 'name slug')
      .populate('seller', 'firstName lastName email')
      .exec();

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async findBySlug(slug: string): Promise<Product> {
    const product = await this.productModel
      .findOne({ slug })
      .populate('category', 'name slug')
      .populate('seller', 'firstName lastName email')
      .exec();

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async findByCategory(categoryId: string, limit: number = 10): Promise<Product[]> {
    return this.productModel
      .find({ category: new Types.ObjectId(categoryId), isActive: true })
      .populate('category', 'name slug')
      .populate('seller', 'firstName lastName email')
      .limit(limit)
      .exec();
  }

  async findFeatured(limit: number = 10): Promise<Product[]> {
    return this.productModel
      .find({ isFeatured: true, isActive: true })
      .populate('category', 'name slug')
      .populate('seller', 'firstName lastName email')
      .limit(limit)
      .exec();
  }

  async update(id: string, updateProductDto: UpdateProductDto, userId: string, userRole: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check if user is the seller or admin
    if (userRole !== 'admin' && product.seller.toString() !== userId) {
      throw new ForbiddenException('You can only update your own products');
    }

    const { name, slug } = updateProductDto;

    // Check if product with same name exists (excluding current product)
    if (name) {
      const existingProduct = await this.productModel.findOne({
        name,
        _id: { $ne: id },
      });
      if (existingProduct) {
        throw new ConflictException('Product with this name already exists');
      }
    }

    // Generate slug if not provided and name is updated
    if (name && !slug) {
      updateProductDto.slug = this.generateSlug(name);
    }

    const updatedProduct = await this.productModel
      .findByIdAndUpdate(id, updateProductDto, { new: true })
      .populate('category', 'name slug')
      .populate('seller', 'firstName lastName email')
      .exec();

    return updatedProduct;
  }

  async remove(id: string, userId: string, userRole: string): Promise<void> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check if user is the seller or admin
    if (userRole !== 'admin' && product.seller.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own products');
    }

    await this.productModel.findByIdAndDelete(id).exec();
  }

  async updateStock(id: string, quantity: number): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.stock < quantity) {
      throw new ConflictException('Insufficient stock');
    }

    product.stock -= quantity;
    product.sold += quantity;

    return product.save();
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
