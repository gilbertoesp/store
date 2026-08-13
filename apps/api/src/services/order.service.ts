import { Prisma } from '@prisma/client';
import prisma from '../db/prisma.js';

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  items: OrderItemInput[];
}

export class OrderValidationError extends Error {}
export class ProductNotFoundError extends Error {}
export class InsufficientStockError extends Error {}

export async function createOrder(input: CreateOrderInput) {
  return prisma.$transaction(async (tx) => {
    let total = 0;
    const orderItems: {
      productId: string;
      quantity: number;
      unitPrice: Prisma.Decimal;
    }[] = [];

    for (const item of input.items) {
      const { productId, quantity } = item;

      if (!productId || !quantity || quantity <= 0) {
        throw new OrderValidationError('Invalid item data');
      }

      const product = await tx.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new ProductNotFoundError(`Product ${productId} not found`);
      }

      if (product.stock < quantity) {
        throw new InsufficientStockError(
          `Insufficient stock for product ${product.name}. Available: ${product.stock}, requested: ${quantity}`
        );
      }

      total += Number(product.price) * quantity;

      orderItems.push({
        productId,
        quantity,
        unitPrice: product.price,
      });

      await tx.product.update({
        where: { id: productId },
        data: {
          stock: {
            decrement: quantity,
          },
        },
      });
    }

    return tx.order.create({
      data: {
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        total,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: true,
      },
    });
  });
}
