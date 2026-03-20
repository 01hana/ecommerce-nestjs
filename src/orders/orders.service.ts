import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateOrderDto) {
    // 產生訂單號碼：YYYYMMDD-流水號
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;

    // 當日訂單數
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const seq = await this.prisma.orders.count({
      where: {
        created_at: { gte: start, lt: end },
      },
    });

    const serial = String(seq + 1).padStart(4, '0');
    const orderNumber = `${datePart}-${serial}`;

    const plainItems = dto.items.map(item => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      qty: item.qty,
    }));

    return await this.prisma.orders.create({
      data: {
        ...dto,
        order_number: orderNumber,
        items: plainItems,
      },
    });
  }
}
