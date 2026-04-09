import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateProductDto } from './dto/create-product.dto';

type NumberLike = { toString(): string } | number;

type ProductRecord = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: NumberLike;
  compareAtPrice: NumberLike | null;
  currency: string;
  inventory: number;
  featured: boolean;
  active: boolean;
  images: string[];
  sizes: string[];
  createdAt: Date;
};

function toNumber(value: NumberLike | null | undefined) {
  if (value === null || value === undefined) {
    return null;
  }

  return Number(value);
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class ProductsService {
  constructor(private readonly database: DatabaseService) {}

  private serializeProduct(product: ProductRecord) {
    return {
      ...product,
      price: toNumber(product.price),
      compareAtPrice: toNumber(product.compareAtPrice),
      createdAt: product.createdAt.toISOString(),
    };
  }

  async findAll() {
    const products = (await this.database.product.findMany({
      where: { active: true },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    })) as ProductRecord[];

    return products.map((product) => this.serializeProduct(product));
  }

  async findBySlug(slug: string) {
    const product = (await this.database.product.findUnique({
      where: { slug },
    })) as ProductRecord | null;

    if (!product || !product.active) {
      throw new NotFoundException('Product not found');
    }

    return this.serializeProduct(product);
  }

  async create(input: CreateProductDto) {
    const baseSlug = slugify(input.name);
    const similarCount = await this.database.product.count({
      where: {
        slug: {
          startsWith: baseSlug,
        },
      },
    });

    const product = (await this.database.product.create({
      data: {
        ...input,
        slug: similarCount > 0 ? `${baseSlug}-${similarCount + 1}` : baseSlug,
        currency: input.currency ?? 'UGX',
        compareAtPrice: input.compareAtPrice ?? null,
        featured: input.featured ?? false,
        active: input.active ?? true,
      },
    })) as ProductRecord;

    return this.serializeProduct(product);
  }
}
