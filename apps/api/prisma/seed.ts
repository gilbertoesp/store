import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const products = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.',
    originCountry: 'Japan',
    category: 'Electronics',
    price: 149.99,
    stock: 50,
    imageUrl: 'https://example.com/headphones.jpg',
  },
  {
    name: 'Smart Watch Series 5',
    description: 'Advanced smartwatch with health monitoring, GPS, and water resistance.',
    originCountry: 'South Korea',
    category: 'Electronics',
    price: 299.99,
    stock: 30,
    imageUrl: 'https://example.com/smartwatch.jpg',
  },
  {
    name: 'Organic Green Tea (100 bags)',
    description: 'Premium organic green tea imported directly from Japan.',
    originCountry: 'Japan',
    category: 'Food & Beverages',
    price: 24.99,
    stock: 100,
    imageUrl: 'https://example.com/greentea.jpg',
  },
  {
    name: 'Italian Leather Wallet',
    description: 'Handcrafted genuine leather wallet with RFID protection.',
    originCountry: 'Italy',
    category: 'Accessories',
    price: 89.99,
    stock: 40,
    imageUrl: 'https://example.com/wallet.jpg',
  },
  {
    name: 'Korean Skincare Set',
    description: 'Complete skincare routine with cleanser, toner, serum, and moisturizer.',
    originCountry: 'South Korea',
    category: 'Beauty',
    price: 79.99,
    stock: 25,
    imageUrl: 'https://example.com/skincare.jpg',
  },
  {
    name: 'German Mechanical Watch',
    description: 'Precision mechanical watch with sapphire crystal and leather strap.',
    originCountry: 'Germany',
    category: 'Accessories',
    price: 449.99,
    stock: 15,
    imageUrl: 'https://example.com/mechanicalwatch.jpg',
  },
  {
    name: 'French Wine Selection (3 bottles)',
    description: 'Curated selection of premium French wines from Bordeaux region.',
    originCountry: 'France',
    category: 'Food & Beverages',
    price: 89.99,
    stock: 20,
    imageUrl: 'https://example.com/wine.jpg',
  },
  {
    name: 'Swiss Army Knife',
    description: 'Multi-functional pocket knife with 12 tools and stainless steel blades.',
    originCountry: 'Switzerland',
    category: 'Tools',
    price: 59.99,
    stock: 60,
    imageUrl: 'https://example.com/swissarmyknife.jpg',
  },
  {
    name: 'Japanese Ceramic Knife Set',
    description: 'Set of 3 ultra-sharp ceramic knives with protective sheaths.',
    originCountry: 'Japan',
    category: 'Kitchen',
    price: 129.99,
    stock: 35,
    imageUrl: 'https://example.com/ceramicknives.jpg',
  },
  {
    name: 'Swedish Designer Lamp',
    description: 'Modern minimalist floor lamp with adjustable brightness.',
    originCountry: 'Sweden',
    category: 'Home Decor',
    price: 199.99,
    stock: 18,
    imageUrl: 'https://example.com/lamp.jpg',
  },
  {
    name: 'Brazilian Coffee Beans (1kg)',
    description: 'Premium Arabica coffee beans roasted to perfection.',
    originCountry: 'Brazil',
    category: 'Food & Beverages',
    price: 34.99,
    stock: 80,
    imageUrl: 'https://example.com/coffee.jpg',
  },
  {
    name: 'Dutch Chocolate Box',
    description: 'Assorted premium Belgian chocolates in gift packaging.',
    originCountry: 'Netherlands',
    category: 'Food & Beverages',
    price: 44.99,
    stock: 45,
    imageUrl: 'https://example.com/chocolate.jpg',
  },
];

async function main() {
  console.log('Starting seed...');

  for (const product of products) {
    await prisma.product.create({
      data: product,
    });
  }

  console.log(`Seeded ${products.length} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });