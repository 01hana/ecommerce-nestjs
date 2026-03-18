import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto';
import { Prisma } from '../generated/prisma/client';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll(dto: PaginationDto) {
    const { page, sizePage } = dto;
    const skip = (page - 1) * sizePage;

    // 1. 建立一個有型別保護的動態查詢容器
    const where: Prisma.categoriesWhereInput = {};

    // 2. 執行事務查詢
    const [total, categories] = await this.prisma.$transaction([
      this.prisma.categories.count({ where }),
      this.prisma.categories.findMany({
        where,
        skip,
        take: sizePage,
        orderBy: { updated_at: 'desc' },
        include: {
          _count: {
            select: { products: true }, // 計算產品數量
          },
        },
      }),
    ]);

    return {
      data: categories,
      total,
      page,
    };
  }

  async findOne(id: number) {
    const category = await this.prisma.categories.findUnique({
      where: { id },
      // 如果想在查分類時順便看到有哪些產品，可以取消下面註解
      include: { products: true },
    });

    if (!category) {
      throw new NotFoundException(`找不到 ID 為 ${id} 的分類`);
    }
    return category;
  }
}
