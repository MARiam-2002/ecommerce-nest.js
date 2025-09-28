import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) { }

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { name, slug } = createCategoryDto;

    // Check if category with same name exists
    const existingCategory = await this.categoryModel.findOne({ name });
    if (existingCategory) {
      throw new ConflictException('Category with this name already exists');
    }

    // Generate slug if not provided
    const categorySlug = slug || this.generateSlug(name);

    const category = new this.categoryModel({
      ...createCategoryDto,
      slug: categorySlug,
    });

    return category.save();
  }

  async findAll(): Promise<Category[]> {
    return this.categoryModel
      .find()
      .populate('parent', 'name slug')
      .sort({ sortOrder: 1, name: 1 })
      .exec();
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryModel
      .findById(id)
      .populate('parent', 'name slug')
      .exec();

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoryModel
      .findOne({ slug })
      .populate('parent', 'name slug')
      .exec();

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async findChildren(parentId: string): Promise<Category[]> {
    return this.categoryModel
      .find({ parent: parentId })
      .populate('parent', 'name slug')
      .sort({ sortOrder: 1, name: 1 })
      .exec();
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const { name, slug } = updateCategoryDto;

    // Check if category with same name exists (excluding current category)
    if (name) {
      const existingCategory = await this.categoryModel.findOne({
        name,
        _id: { $ne: id },
      });
      if (existingCategory) {
        throw new ConflictException('Category with this name already exists');
      }
    }

    // Generate slug if not provided and name is updated
    if (name && !slug) {
      updateCategoryDto.slug = this.generateSlug(name);
    }

    const category = await this.categoryModel
      .findByIdAndUpdate(id, updateCategoryDto, { new: true })
      .populate('parent', 'name slug')
      .exec();

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async remove(id: string): Promise<void> {
    // Check if category has children
    const children = await this.categoryModel.find({ parent: id });
    if (children.length > 0) {
      throw new ConflictException('Cannot delete category with subcategories');
    }

    const result = await this.categoryModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Category not found');
    }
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
